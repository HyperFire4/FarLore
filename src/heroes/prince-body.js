/* The Flame Prince's clothes, armour and hair, built on the same skeleton as the first hero (centimetres, T-pose), so every move fits him too.
   His cape is in cape.js, his bow in bow.js */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,V} from '../world/palette.js';
import {mat,ramp,wear,kindsOf} from '../world/ink.js';
import {ST} from '../world/state.js';
import {flat} from '../world/kit.js';
import {TOOLS,skin,buf,mkBuf,inkH,bi,BP} from '../world/hero.js';

const {add,into,xf,gridG,out,tubeR,sheet,cord,ribbon,nr2,cr,lin,rig,wT,wA,wL,wF,wH,lock}=TOOLS,TAU=PI*2;
const RED='#ab2024',RED2='#8a1a20',RED3='#5e1118',GOLD='#e2a53a',GOLD2='#94601c',PALE='#f7d27a',SKN='#ffd3b6',NAIL='#ffe6d6',BRN='#6b4228',BRN2='#482a18',BRN3='#875636',TROU='#312e30',TROU2='#201e21',SOLE='#24160f',G=10;
/* his bare right arm: how far out, half height, half depth, how high */
const BARE=[[19,6.8,6.9,144.1],[25,6.7,7,144],[30,6.9,7.3,143.8],[35,6.6,6.9,143.8],[40,5.8,6.1,144],[44,5.6,5.8,144.1],[49,5.8,5.9,144.1],[54,5.2,5.2,144.1],[62,4.1,4.2,144.1],[70,3.4,4,144.1]];
const box=(w,h,d,x,y,z,r=[0,0,0])=>xf(new T.BoxGeometry(w,h,d),x,y,z,[1,1,1],r);
/* his chest is broader than the first hero's: rings of height, half width, half depth, how far forward */
const TORSO=[[92,12.8,9.6,-.4],[100,12.6,9.3,-.4],[106,12.7,9.2,-.7],[114,14.2,10.1,-1],[122,16.8,11.5,-1.6],[130,18.9,12.5,-2.2],[137,19.2,12,-3],[142,16.6,10.3,-3.9],[146,11.6,8.2,-4.4],[149,6.8,6.4,-4.7]],TR=cr(TORSO,8);
/* a place on his chest: a round him (0 in front, to his left), y high, o in front of the cloth */
const on=(a,y,o=0)=>{let i=0;while(i<TR.length-2&&TR[i+1][0]<y)i++;const p=TR[i],q=TR[i+1],t=max(0,min(1,(y-p[0])/(q[0]-p[0]))),r=p.map((v,k)=>mix(v,q[k],t));return[sin(a)*(r[1]+o),y,r[3]+cos(a)*(r[2]+o)]};
const band=(y0,y1,o,c,k=G,w=rig('Hips'))=>{const R=[[y0,0],[y0,o],[y1,o],[y1,0]].map(([y,v])=>Array.from({length:28},(_,j)=>on(j/28*TAU,y,v))),f=out(gridG(R,1)).toNonIndexed();f.computeVertexNormals();add([[f,c,k]],w)};
/* a stroke of embroidery that runs out thin, like drawn with a brush */
const stroke=(P,r,w,c=GOLD)=>{if(c===GOLD2)r*=.72;cord(P,r,c,w,G,c===GOLD2?4:5,r*.25)};
/* a flame of gold that lies flat on the cloth, pointed at both ends, with a ridge down the middle */
const leaf=(P,w,wt,c=GOLD)=>{const cv=new T.CatmullRomCurve3(P.map(p=>V(...p))),R=[];for(let i=0;i<=7;i++){const t=i/7,o=cv.getPoint(t),d=cv.getTangent(t),N=V(o.x,0,o.z+3).normalize(),s=d.clone().cross(N).normalize(),q=max(.03,w*sin(PI*min(1,t*.86+.14))**.8*(1-.25*t));R.push([[1,-.1],[0,.75],[-1,-.1]].map(([a,b])=>o.clone().addScaledVector(s,a*q).addScaledVector(N,b*min(.8,q)).toArray()))}const g=out(gridG(R)).toNonIndexed();g.computeVertexNormals();add([[g,c,G]],wt)};
/* a curl on a surface at(u,v), measured in centimetres: from the middle outwards, turning t times */
const curl=(at,u,v,r,a0,t,w,th=.36,c=GOLD)=>stroke(Array.from({length:8},(_,i)=>{const k=i/7,a=a0+t*TAU*k,q=r*(1-.8*k);return at(u+cos(a)*q,v+sin(a)*q)}),th,w,c);
/* a stone that glows, in a ring of gold. n: the way it faces */
let GEMS=[];const gem=(o,n,rx,ry,w)=>{const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),V(...n).normalize()),P=(g,c,k)=>add([[g.applyQuaternion(q).translate(...o),c,k]],w);P(new T.TorusGeometry(1,.24,6,14).scale(rx,ry,2.4),GOLD,G);P(new T.CylinderGeometry(1.12,1.2,.8,14).rotateX(PI/2).scale(rx,ry,1),GOLD2,G);GEMS.push(()=>P(new T.SphereGeometry(1,12,6).scale(rx*.86,ry*.86,.9).translate(0,0,.35),'#ff8420'))};
/* the sun, his sign: a disc with rays */
const sun=(o,r,rays,w,tilt=0)=>{const P=(g,c,k)=>{add([[g.rotateX(tilt).translate(...o),c,k]],w)};P(new T.CylinderGeometry(r,r,1.1,18).rotateX(PI/2),GOLD,G);P(new T.CylinderGeometry(r*.62,r*.62,1.7,14).rotateX(PI/2),PALE,G);P(new T.TorusGeometry(r*.8,r*.09,5,18).translate(0,0,.7),GOLD2,G);
 for(let i=0;i<rays;i++){const a=i/rays*TAU,l=r*(i%2?.42:.7);P(new T.ConeGeometry(r*.17,l,4).translate(0,r+l*.42,0).rotateZ(a),GOLD,G)}};


/* a hand: the palm with its knuckles and the ball of the thumb, and five fingers that are one skin over three bones each, thicker at the joints, with nails */
const hand=S=>{const s=S==='Left'?1:-1,W=wA(S),N=16,F=[['Index',-4.8,.34],['Middle',-7.1,.42],['Ring',-9,.34],['Pinky',-10.9,.26]],pose=(a,y,z)=>[a*s,y,z];
 /* x, half thickness, half width, how high, how far back */
 const palm=cr([[67,3.1,3.3,144.1,-7.1],[70,2.55,3.35,144.1,-7.1],[72.6,2.35,4,144,-7.2],[75.6,2.25,4.55,143.9,-7.4],[78.6,2.05,4.6,143.8,-7.6],[80.4,1.6,4.4,143.7,-7.7],[81.4,.95,4.05,143.6,-7.8]],3);
 const ring=([x,ry,rz,yc,zc])=>Array.from({length:N},(_,j)=>{const a=j/N*TAU,c=cos(a),q=sin(a),p=v=>Math.sign(v)*abs(v)**.78,z=zc+p(q)*rz;let y=yc+p(c)*ry;
  if(c>.2)for(const[,k,h]of F)y+=h*Math.exp(-(((x-80.3)/1.5)**2)-(((z-k)/.75)**2))*1.25;
  if(c<-.2){y-=1.0*Math.exp(-(((x-74.4)/2.6)**2)-(((z+4.8)/1.9)**2))+.55*Math.exp(-(((x-74)/3)**2)-(((z+10.4)/1.6)**2))}return pose(x,y,z)});
 const cap=(r,x)=>{const m=[0,0,0];for(const p of r)for(let e=0;e<3;e++)m[e]+=p[e]/r.length;m[0]=x*s;return r.map(p=>p.map((v,e)=>mix(m[e],v,.02)))},P=palm.map(ring);add([[out(gridG([cap(P[0],67),...P,cap(P.at(-1),81.7)],1)),SKN]],W);
 for(const f of['Thumb','Index','Middle','Ring','Pinky']){const B=[1,2,3,4].map(k=>BP[bi(S+'Hand'+f+k)]),th=f==='Thumb',n=k=>S+'Hand'+(k?f+k:''),r0={Thumb:1.3,Index:1.2,Middle:1.25,Ring:1.18,Pinky:1.02}[f];
  const d=B[3].clone().sub(B[0]).normalize(),L=B.map(b=>b.clone().sub(B[0]).dot(d)),side=th?V(-.35*s,.30,1).addScaledVector(d,-V(-.35*s,.30,1).dot(d)).normalize():V(0,0,1),top=side.clone().cross(d).multiplyScalar(s>0?1:-1).normalize();if(top.y<0)top.negate();
  const at=l=>{let k=l<=L[1]?0:l<=L[2]?1:2;return B[k].clone().lerp(B[k+1],(l-L[k])/(L[k+1]-L[k]))},J=.55;
  /* along it, how thick, how wide, how much the joint stands out above */
  const R=th?[[-1.6,1.5,1.5,0],[0,1.95,1.75,0],[1.6,1.85,1.65,0],[L[1]-J,1.36,1.34,.12],[L[1],1.34,1.38,.28],[L[1]+J,1.26,1.3,.12],[(L[1]+L[2])/2,1.12,1.18,0],[L[2]-J,1.14,1.24,.06],[L[2],1.15,1.28,.16],[L[2]+J,1.08,1.26,.04],[L[3]-.9,.98,1.2,0],[L[3]-.1,.8,1,-.06],[L[3]+.45,.42,.58,-.16]]
   :[[-1.8,1.0,1.02,0],[-J,1.12,1.04,.12],[0,1.12,1.04,.22],[J,1.06,1.02,.12],[1.9,1,1,0],[L[1]-J,.98,1,.06],[L[1],1,1.05,.24],[L[1]+J,.94,.99,.06],[(L[1]+L[2])/2,.88,.93,0],[L[2]-J,.86,.93,.03],[L[2],.88,.96,.15],[L[2]+J,.82,.91,.03],[L[3]-.75,.74,.84,0],[L[3]-.05,.58,.68,-.05],[L[3]+.38,.28,.36,-.13]].map(r=>[r[0],r[1]*r0,r[2]*r0,r[3]]);
  const row=([l,a,b,h],k=1)=>Array.from({length:10},(_,j)=>{const q=j/10*TAU,c=cos(q),o=at(l);return o.addScaledVector(top,(c*a+max(0,c)*h)*k+min(0,h)).addScaledVector(side,sin(q)*b*k).toArray()});
  const w=(x,y,z)=>{const l=(x-B[0].x)*d.x+(y-B[0].y)*d.y+(z-B[0].z)*d.z;return lin(l,[[n(0),-1.2],[n(1),th?1.2:.6],[n(1),L[1]-.7],[n(2),L[1]+.7],[n(2),L[2]-.7],[n(3),L[2]+.7]])};
  add([[out(gridG([row(R[0],.03),...R.map(r=>row(r)),row(R.at(-1),.03)],1)),SKN]],w);
  /* the nail */{const u=th?1.05:.74*r0/1.1,g=new T.SphereGeometry(1,8,5).scale(u*1.25,.22,u),m=new T.Matrix4().makeBasis(d,top,d.clone().cross(top)).setPosition(at(L[3]-u*.75).addScaledVector(top,(th?.92:.66*r0)));g.applyMatrix4(m);add([[g,NAIL]],rig(n(3)))}}};
const body=()=>{
/* ---- tunic: dark red, tight at the waist, with seams that follow the muscles ---- */
add([[tubeR('y',TORSO,30,3),RED]],wT);const hips=rig('Hips'),at=(u,y)=>on(u/15,y,.55);
for(const s of[-1,1]){cord([105,111,118,126,134].map((y,i)=>on(s*[.62,.60,.62,.70,.84][i],y,.25)),.34,GOLD,wT,G,5);for(const a of[1.75,2.6])cord([106,114,122,130,136].map(y=>on(s*a,y,.2)),.3,RED3,wT,0,4);
 /* the edge down the middle */cord([105,110,116,121.5].map(y=>on(s*.055,y,.45)),.36,GOLD,wT,G,5)}
/* a phoenix with its wings raised, sewn in gold: broad flames that open to both sides */
for(const s of[-1,1]){const lf=(p,w)=>leaf(p.map(([u,y])=>at(s*u,y)),w,wT);
 lf([[.5,111],[2.6,113.4],[4.4,117.4],[8.6,122.6]],1.15);lf([[.6,109.2],[3.4,110.4],[6,113.2],[10.4,117.4]],1.1);lf([[.7,107.6],[3.6,107.6],[6.8,109.4],[10.4,112.8]],.95);
 lf([[.5,113.6],[1.7,116.4],[2.4,119.4],[4.6,123.4]],1);curl((u,y)=>at(u*s,y),8.2,107.4,1.5,PI/2,-1,wT,.42);curl((u,y)=>at(u*s,y),11.2,121.6,1.4,-PI/2,1,wT,.4);stroke([[9.4,107],[10.4,103]].map(([u,y])=>at(s*u,y+2)),.4,wT)}
leaf([[0,106.4],[0,111],[0,115],[0,120.4]].map(([u,y])=>at(u,y).map((v,i)=>i===2?v+.5:v)),1.1,wT,PALE);
/* ---- the gold plate over his chest: from shoulder to shoulder, pointed in the middle, a glowing stone at the point ---- */
{const n=21,Y=[0,.5,1],top=u=>139.5-3.4*(1-abs(u)**1.4),bot=u=>132.4-9*(1-abs(u))**1.25,P=Y.map(v=>Array.from({length:n},(_,i)=>{const u=i/(n-1)*2-1;return on(u*1.02,mix(top(u),bot(u),v),1.5+.7*sin(v*PI))}));sheet(P,.9,GOLD,GOLD2,wT,G);cord(P[0],.5,PALE,wT,G,6);cord(P[2],.62,PALE,wT,G,6);
 const pl=(u,y)=>on(u/15,y,2.5);for(const s of[-1,1]){curl((u,y)=>pl(u*s,y),5.2,132.2,1.9,-.5,1.05,wT,.34,GOLD2);curl((u,y)=>pl(u*s,y),9.2,134.4,1.7,2.6,-1,wT,.32,GOLD2);stroke([[2.4,130.4],[4.2,129.2],[6.8,130.2]].map(([u,y])=>pl(u*s,y)),.3,wT,GOLD2);stroke([[7,132.6],[9.2,131.4],[12,133.8]].map(([u,y])=>pl(u*s,y)),.3,wT,GOLD2)}gem(on(0,129.6,2.6),[0,.05,1],1.5,2.3,wT)}
/* ---- belt ---- */
band(97.2,104.8,1,RED3,0);band(98.4,103.4,1.5,GOLD);band(98,98.8,2,PALE);band(103,103.8,2,PALE);sun([0,100.9,11.2],3.5,12,hips);
for(const s of[-1,1])for(let i=0;i<4;i++)curl((u,y)=>on(u/14*s,y,1.95),7+i*5.4,100.9,1.5,i%2?0:PI,i%2?-1.05:1.05,hips,.34,GOLD2);
/* ---- the hem of the tunic: short and close to his hips, two halves, open in front and behind ---- */
for(const s of[-1,1]){const S=s>0?'LeftUpLeg':'RightUpLeg',nA=17,Y=[99.5,96.6,93.6,90.4,87.4],L=Y.length-1,w=(x,y)=>{const k=.96*ss(99.5,91,y);return[['Hips',1-k],[S,k]]};
 const pt=(i,j)=>{const t=i/L,u=j/(nA-1),a=s*mix(.02+.30*t**1.5,PI-.05-.12*t,u);return[sin(a)*mix(13.6,17.6,t**.7),Y[i]+t*2.2*(1-u)**3,cos(a)*mix(10.9,13.2,t**.6)-.4]},P=Y.map((_,i)=>Array.from({length:nA},(_,j)=>pt(i,j)));
 sheet(s>0?[...P].reverse():P,.7,RED,RED3,w);cord(P[L],.5,GOLD,w,G,6);cord(P.map(r=>r[0]),.46,GOLD,w,G,6);cord(P.map(r=>r[nA-1]),.4,GOLD,w,G,5);cord(P[L-1].map(q=>{const l=hypot(q[0],q[2]);return[q[0]*(1+.4/l),q[1]+1,q[2]*(1+.4/l)]}),.2,GOLD2,w,G,4)}
/* ---- arms. His right one is bare from the elbow of the short sleeve, so that the fire in it shows; the left has a long sleeve ---- */
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wA(S),X=R=>R.map(r=>[r[0]*s,...r.slice(1)]),AR=(R,c,w=W,N=16,k=0)=>add([[tubeR('x',X(R),N,3),c,k]],w);
 if(s<0){AR(BARE,SKN);AR([[8,8.2,8,141.5,-5.5],[13,8.6,8.4,142.6,-6.3],[18,8.4,8.4],[23,8,8.3],[25.4,7.4,7.8]],RED);AR([[23.8,7.9,8.2],[24.1,8.4,8.7],[25.2,8.4,8.7],[25.5,7.2,7.5]],GOLD,W,16,G)}
 else{AR([[8,8.2,8,141.5,-5.5],[13,8.6,8.4,142.6,-6.3],[18,8.6,8.4],[26,8,8.3],[33,7.8,8.2,143.7],[39,7.2,7.5],[43,7,7.2],[47,7.3,7.3],[50,6.6,6.6]],RED);AR([[50,5.2,5.2],[60,3.7,3.8],[66,2.9,3.3],[70,2.5,3.3]],SKN)}
 /* the arm that holds the bow has a slim bracer, the other one only a narrow band at the wrist, so that nothing hides the fire in his skin */
 const top=(x,a,q)=>[x*s,144.1+cos(a)*q,-7.1+sin(a)*q];
 if(s<0){AR([[62.6,4.1,4.2],[62.8,4.7,4.8],[66.4,4.4,4.7],[66.6,3.8,4.1]],BRN2);AR([[63.4,4.5,4.6],[63.5,5.1,5.2],[65.7,4.9,5.1],[65.8,4.2,4.4]],GOLD,W,16,G);gem(top(64.6,0,4.9),[0,1,0],.8,1,W)}
 else{const xs=[51.5,53,56,59.5,63,65.4,66.8],r=[6.2,5.85,5.35,4.85,4.4,4.2,4.4];AR([[50.6,5.3,5.3],[51.2,5.6,5.6],[57,4.7,4.75],[64,3.65,3.75],[67.2,3.55,3.75],[67.8,2.7,3.3]],BRN);for(const[x,q]of[[55,5.3],[61.4,4.32]])AR([[x-.8,q-.8,q-.8],[x-.6,q+.06,q+.1],[x+.6,q-.12,q-.08],[x+.8,q-.9,q-.9]],BRN2);
 const P=xs.map((x,i)=>Array.from({length:15},(_,j)=>{const u=j/7-1;return top(x+(i===0?2.4*abs(u)**1.5-1.2*(1-abs(u)):i===6?-1.2*u*u:0),u*1.45,r[i])}));sheet([...P].reverse(),.5,GOLD,GOLD2,W,G);cord(P[0],.38,PALE,W,G,6);cord(P[6],.38,PALE,W,G,6);for(const j of[0,14])cord(P.map(q=>q[j]),.3,PALE,W,G,5);
  const R=x=>{let i=0;while(i<5&&xs[i+1]<x)i++;return mix(r[i],r[i+1],(x-xs[i])/(xs[i+1]-xs[i]))},br=(u,x)=>top(x,u/5.4,R(x)+.08);gem(top(54.6,0,5.75),[0,1,0],1.1,1.4,W);for(const q of[-1,1]){const f=(p,t)=>stroke(p.map(([x,u])=>br(q*u,x)),t,W,GOLD2);f([[57,.2],[59.4,1.9],[61.8,2.4],[63.2,1.5],[62.4,.6]],.3);f([[54,2.6],[56.6,3.6],[59.4,4.2],[60.6,3.4]],.28)}}
 hand(S);
 /* ---- shoulder armour: a small dome, close to the shoulder. On his left, where he turns towards the enemy, there is one more plate below it ---- */
 const cap=(xs,rs,am,w,yo,rim,dip=1.5)=>{const N=19,P=xs.map((x,i)=>Array.from({length:N},(_,j)=>{const u=j/(N-1)*2-1,a=u*am;return[x*s+(i===xs.length-1?s*dip*(1-u*u):0),143.2+yo+cos(a)*rs[i],-7+sin(a)*rs[i]*1.04]}));sheet(s>0?[...P].reverse():P,.7,GOLD,GOLD2,w,G);cord(P[xs.length-1],rim,PALE,w,G,6);for(const j of[0,N-1])cord(P.map(r=>r[j]),rim*.85,PALE,w,G,5);return P};
 const w1=rig([S+'Shoulder',.55],[S+'Arm',.45]),w2=rig(S+'Arm'),z=s>0?1:.94,DX=s>0?[10.4,12.6,15.6,18.8,21.6,23.4]:[11.4,13.2,15.6,18,20,21.2],DR=[8.3,9.9,10.7,10.8,10.4,10].map(r=>r*z);
 if(s>0)cap([21,24.2,27],[9.7,9.4,8.9],1.3,w2,.1,.42);const D0=cap(DX,DR,s>0?1.4:1.2,w1,.2,.5,1.8);cord(D0[0],.46,PALE,w1,G,6);
 /* its engraving: a flame that opens to both sides, and curls */
 const dm=(u,k)=>{const f=max(0,min(4.999,k)),i=f|0,q=mix(DR[i],DR[i+1],f-i)+.12,a=u/10;return[mix(DX[i],DX[i+1],f-i)*s,143.4+cos(a)*q,-7+sin(a)*q*1.04]};
 for(const q of[-1,1]){const f=(p,t)=>stroke(p.map(([u,x])=>dm(q*u,x)),t,w1,GOLD2);f([[.3,4.4],[2.6,3.6],[4.4,2.4],[3.6,1.4],[2,1.7],[2.4,2.3]],.32);f([[1.2,4.5],[5,4.2],[8,3.2],[8.6,2],[7.2,1.6],[6.6,2.2]],.32)}
 /* the clasp that holds the cape */gem([s*12.6,139.4,8.6],[s*.42,.12,1],1.6,2,rig('Spine2'))}
/* ---- legs: dark trousers, a little wide over the boots, with a gold seam ---- */
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wL(S),X=8.2*s,LR=(R,c,w=W,N=18,k=0)=>add([[tubeR('y',R.map(r=>[r[0],r[1],r[2],r[3]||0,r[4]??X]),N,3),c,k]],w),gw=rig(S+'Leg');
 LR([[42,6.4,7.4,-.8],[46,7.4,8.6,-.4],[49.4,9,10,.1],[52.6,9.2,10.4,.4],[57,8.3,9.6,.5],[64,8.5,9.6,.2],[73,9.2,10.4,0],[84,7.6,8.8,-.4],[93,6.6,7.8,-.6,X*.86],[100,7.4,8.2,-.5,X*.78]],TROU);
 for(const a of[.62,1.5])cord([53,62,72,80,86.5].map((y,i)=>[X+s*sin(a)*([9.2,8.5,9.0,8.4,7.3][i]+.05),y,cos(a)*([10.3,9.5,10.2,9.4,8.5][i]+.1)+.1-(i>2?.35:0)]),.27,GOLD,W,G,4);
 /* boots of brown leather up to the knee, the top folded over */
 LR([[5.5,5,6,-3.2],[9.5,5.3,6.6,-3.1],[14,5.4,6.8,-3],[20,6.1,7.4,-2.5],[28,7.2,8.5,-1.8],[36,7.8,9,-1.1],[42,8,9.2,-.6],[45,8.2,9.4,-.4],[46,7,8,-.4]],BRN,gw);
 {const nt=a=>5.6*max(0,1-abs(a)/.5),R=[[47.6,9.4,10.8,-.2],[44.6,9.3,10.7,-.4],[40.4,8.8,10.2,-.8]],P=R.map((r,i)=>Array.from({length:25},(_,j)=>{const a=(j/24-.5)*TAU;return[X+sin(a)*r[1],r[0]+(i===2?1.6*sin(a*1.5)**2-nt(a)*.35:nt(a)*.25),r[3]+cos(a)*r[2]]}));sheet(P,.9,BRN3,BRN2,gw);cord(P[0],.42,BRN2,gw,0,5);cord(P[2],.42,BRN2,gw,0,5)}
 /* the pointed plate on the knee, and the ornament that runs down from it */
 const fr=(u,y)=>{const t=(y-9.5)/33,a=u/8;return[X+sin(a)*(mix(5.4,8.1,t)+.35),y,mix(-3,-.6,t)+cos(a)*(mix(6.7,9.3,t)+.35)]};
 {const q=(k,o)=>[[0,52.4],[3.6,47.2],[0,39.4],[-3.6,47.2]].map(([u,y])=>[X+u*k,47+(y-47)*k,10.6+o-abs(u)*k*.34-(y<47?.9*k:0)]),A=q(1,0),B=q(.62,1.1),g=(l,c)=>{const v=l.flat(2),h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(v,3));h.computeVertexNormals();add([[h,c,G]],gw)};for(let i=0;i<4;i++){const j=(i+1)%4;g([[A[j],A[i],B[i]],[A[j],B[i],B[j]]].flat(),i%2?GOLD:PALE)}g([B[1],B[0],B[2],B[0],B[3],B[2]].map(p=>p),GOLD);cord([...A,A[0]].map((p,i)=>p),.38,PALE,gw,G,5)}
 for(const q of[-1,1]){const f=(p,t)=>stroke(p.map(([u,y])=>fr(q*u,y)),t,gw);f([[.3,36],[2.8,34],[4.6,30.4],[3.6,27.6],[2,29]],.46);f([[.4,32],[2.2,28],[1.6,23],[.3,18]],.46);f([[.5,27],[3,23.6],[3.6,20],[2.4,18.6]],.38);f([[5.8,38],[7.2,33],[6.2,26],[4.6,20]],.32)}
 cord([36,30,24,17].map(y=>fr(0,y)),.42,GOLD,gw,G,5);
 /* buckle strap round the calf, and the gold edge above the shoe */
 LR([[23.4,6.4,7.8,-2.2],[23.6,7.2,8.6,-2.2],[25.6,7.3,8.8,-2],[25.8,6.6,8,-2]],BRN2,gw);{const P=[[8.6,6.3,7.6,-3.1],[11.4,6.2,7.5,-3.1]].map((r,i)=>Array.from({length:21},(_,j)=>{const a=j/20*TAU;return[X+sin(a)*r[1],r[0]+(i?2.2*max(0,cos(a))**6:-1.4*max(0,cos(a))**6),r[3]+cos(a)*r[2]]}));sheet(P,.7,GOLD,GOLD2,gw,G);cord(P[0],.36,PALE,gw,G,5);cord(P[1],.36,PALE,gw,G,5)}
 /* shoes */
 const F=(R,c,w=wF(S))=>add([[tubeR('z',R.map(r=>[...r,X]),14,3),c]],w);F([[-10.4,3.3,3,4],[-8.5,4.5,4.8,5],[-3,5,6.4,6.6],[2,5.1,5.8,6.2],[7,5.3,4.5,4.9],[12,5.1,3.6,3.9],[16,4.1,2.8,3.1],[18.8,2,1.4,2.2]],BRN);F([[-11,3.8,1.1,1],[-8,4.9,1.3,1.1],[0,4.8,1.3,1.1],[8,5.7,1.3,1.1],[14,5.3,1.3,1.1],[19.4,2.4,1.1,1]],SOLE);
 {const w=rig(S+'Foot'),Q=[0,.5,1].map(t=>Array.from({length:11},(_,j)=>{const a=mix(-1.5,1.5,j/10),z=mix(-1,4.6,t),k=1-.15*t;return[X+sin(a)*6*k,6.2+cos(a)*6.9*k-1.7*t,z]}));sheet(Q,.7,GOLD,GOLD2,w,G);cord(Q[0],.42,PALE,w,G,5);cord(Q[2],.42,PALE,w,G,5);for(const q of[-1,1])stroke([[.2,.3],[.9,.35],[1,.7],[.5,.72]].map(([a,t])=>[X+sin(q*a)*6.3*(1-.15*t),6.2+cos(a)*7.2*(1-.15*t)-1.7*t,mix(-1,4.6,t)]),.3,w,GOLD2);cord([[-4.4,3.6,11.4],[-2.6,6.6,11],[0,7.7,10.8],[2.6,6.6,11],[4.4,3.6,11.4]].map(([a,y,z])=>[X+a,y,z]),.3,BRN2,wF(S),0,4)}}
};
/* ---- what glows: the fire in his arms and the stones. A paint of its own, because it lights up when he calls the fire ---- */
const marks=()=>{const C='#ffdca0',EDGE='#6e1f0a',HALO='#0000ff';for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wA(S);
 if(s<0){/* flames drawn flat on the skin of his bare arm, from the shoulder to the wrist: each one a broad stroke that ends in a point, with a dark edge */
 const at=(x,a,o)=>{let i=0;while(i<BARE.length-2&&BARE[i+1][0]<x)i++;const p=BARE[i],q=BARE[i+1],t=max(0,min(1,(x-p[0])/(q[0]-p[0])));return[x*s,mix(p[3],q[3],t)+cos(a)*(mix(p[1],q[1],t)+o),-7.1+sin(a)*(mix(p[2],q[2],t)+o)]};
 const flame=(P,w,ends=0)=>{const cv=new T.CatmullRomCurve3(P.map(([x,a])=>V(x,a*5.6,0))),n=P.length*4,lay=(o,g,c)=>{const R=[];for(let i=0;i<=n;i++){const t=i/n,p=cv.getPoint(t),d=cv.getTangent(t),q=(ends?w*sin(PI*min(1,max(0,t)))**.55:w*min(1,.25+t*4)*(1-t)**.75)+g;R.push([-1,-.5,0,.5,1].map(k=>at(p.x-d.y*q*k,(p.y+d.x*q*k)/5.6,o+.05*(1-k*k))))}add([[out(gridG(R)),c]],W)};lay(.05,.75,HALO);lay(.10,.24,EDGE);lay(.18,0,C)};
 for(let j=0;j<2;j++){const o=j*PI+.35,f=(P,w,e)=>flame(P.map(([x,a])=>[x,a+o]),w,e);
  /* a river of fire that winds round the arm, and the flames that leave it */
  f([[27,-1.2],[30.5,-.55],[34.5,-.2],[39,-.12],[43.5,.2],[48,.85],[53,1.3],[58,1.75],[61.8,2.3]],.95,1);
  f([[31,-.5],[33.4,-.95],[36.6,-1.0],[39.4,-.7],[41.8,-.95]],1);f([[34,-.15],[36,.5],[39,.85],[41.8,.75],[43.8,1.05]],1.05);f([[39.6,-.1],[42.4,-.62],[45.6,-.62],[48.4,-.25],[50.8,-.4]],.95);f([[45.4,.4],[48.6,.12],[51.6,.35],[54,.2],[56.4,.5]],.8);f([[49,.95],[50.6,1.65],[53.4,2],[56.2,1.85],[58.4,2.1]],.78);f([[54.4,1.4],[57,1.0],[59.4,1.2],[61.6,1.05]],.62);
  f([[27.2,.2],[29.4,.75],[32.2,.82],[34.4,1.25],[36.8,1.3]],.9);f([[27,-.55],[29,-.2],[31.4,.1],[33,.55]],.6)}}
 /* over the backs of the hands and up the fingers */const hw=rig(S+'Hand'),h=(p,t)=>cord(p.map(([x,y,z])=>[x*s,y,z]),t,C,hw,0,5,t*.4);h([[68.8,146.7,-7],[72,146.4,-6.4],[75,146.2,-7.6],[77.6,146,-7],[79.4,146,-7.6]],.26);h([[72,146.4,-6.4],[75,146.1,-4.9],[78.6,145.8,-4.4]],.22);h([[73.4,146.35,-7],[75.6,146.1,-9],[78.4,145.8,-9.6]],.22)}
 for(const f of GEMS)f();GEMS=[]};

const HAIR=['#1d1717','#2a2020','#130f10','#3d2c28'],FIRE=['#e2601a','#f08a2a'];
let D;const recolour=(s0,a,b,c)=>{/* the ends of his hair glow like embers */const L1=a.distanceTo(b),L=L1+b.distanceTo(c),C0=new T.Color('#7c2410'),C1=new T.Color(FIRE[0]),C2=new T.Color(FIRE[1]),k=new T.Color();for(let i=s0;i<D.p.length/3;i++){const p=V(D.p[i*3],D.p[i*3+1],D.p[i*3+2]),t=1-p.distanceTo(c)/L;if(p.distanceTo(a)<L1*.9||t<.70)continue;k.setRGB(D.c[i*3],D.c[i*3+1],D.c[i*3+2]);if(t<.80)k.lerp(C0,(t-.70)/.10);else if(t<.90)k.copy(C0).lerp(C1,(t-.80)/.10);else k.copy(C1).lerp(C2,(t-.90)/.10);D.c[i*3]=k.r;D.c[i*3+1]=k.g;D.c[i*3+2]=k.b}};
/* how his head differs from the first hero's: a smaller and longer one for a grown man, narrower towards the chin */
const PV=[0,155.5,-2.6],shrink=p=>{const k=ss(153,160,p.y),t=(v,i,s)=>PV[i]+(v-PV[i])*mix(1,s,k);return p.set(t(p.x,0,.875),t(p.y,1,.93),t(p.z,2,.9))};
/* his face, modelled: rings of height, half width, half depth, how far forward, and on their front brow, sockets, nose, cheekbones and chin */
const SKULL=[[157.5,.6,.8,6],[158,2.7,2.3,5.5],[159,4.4,4.4,3.9],[160.6,5.9,6.5,2.3],[162.4,6.95,8.1,.9],[164.6,7.5,9.2,0],[167,7.9,9.9,-.6],[169.6,8.2,10.4,-1],[172.4,8.6,10.8,-1.4],[175.4,8.8,11,-1.7],[178.6,8.5,10.5,-1.8],[181.8,7.1,8.8,-1.9],[184.2,4.5,5.6,-2],[185.2,.3,.4,-2]];
const NOSE=[[172.4,0,1],[171.4,.35,.85],[170,.75,.8],[168.2,1.3,.9],[166.6,1.95,1.1],[165.8,2.2,1.3],[165.2,1.95,1.35],[164.7,.7,1.2],[164.3,0,1]],bump=(x,y,a,b,w,h)=>Math.exp(-(((x-a)/w)**2)-(((y-b)/h)**2));
const front=(x,y)=>{x=abs(x);let i=0;while(i<NOSE.length-2&&NOSE[i+1][0]>y)i++;const p=NOSE[i],q=NOSE[i+1],t=max(0,min(1,(p[0]-y)/(p[0]-q[0]))),h=mix(p[1],q[1],t),w=mix(p[2],q[2],t);
 return h*max(0,1-(x/(1.75*w))**2)**1.4+.55*bump(x,y,1.2,165.3,.55,.55)+.6*bump(x,y,2.8,171.9,2.8,.75)-.95*bump(x,y,3.7,170,1.9,1.05)+.4*bump(x,y,3.9,169.8,1.3,.75)+.35*bump(x,y,5.4,167.2,1.8,1.2)-.3*bump(x,y,5.2,163.6,1.7,1.5)
  +.35*bump(x,y,0,162.3,2.6,1.5)-.12*bump(x,y,0,160.6,1.6,.6)+.8*bump(x,y,0,159,2.1,1)};
/* face, ears and neck are one skin. pic: where on the painted face a point lies, or on a patch of plain or shaded skin beside it */
const faceG=()=>{const N=21,A=[];for(let i=-N;i<=N;i++)A.push(Math.sign(i)*(abs(i)/N)**1.45*PI*.5);for(let i=1;i<11;i++)A.push(PI*.5+i/11*PI);
 const v=[],n=[],uv=[],ix=[],si=[],sw=[],put=(g,pic,w)=>{const b=v.length/3,p=g.attributes.position,m=g.attributes.normal;for(let i=0;i<p.count;i++){v.push(p.getX(i),p.getY(i),p.getZ(i));n.push(m.getX(i),m.getY(i),m.getZ(i));uv.push(...pic(p.getX(i),p.getY(i),p.getZ(i)));const l=w(p.getX(i),p.getY(i));for(let k=0;k<4;k++){si.push(l[k]?bi(l[k][0]):0);sw.push(l[k]?l[k][1]:0)}}for(const i of g.index.array)ix.push(b+i)};
 const P=cr(SKULL,5).map(([y,w,d,z])=>A.map(a=>{const c=cos(a),x=sin(a)*w;return[x,y,z+c*d*(c>0?1-.05*c*c*c:1)+(c>0?front(x,y)*ss(0,.4,c):0)]})),hw=[['Head',1]],plain=[.96,.5],dim=[.992,.5];
 {const g=out(gridG(P,1)),p=g.attributes.position;for(let i=0;i<p.count;i++)shrink(q0.fromBufferAttribute(p,i)).toArray(p.array,i*3);g.computeVertexNormals();const raw=P.flat();let i=0;put(g,()=>{const[x,y,z]=raw[i++];return[z<-1.6?x<0?.03:.96:.5+x/20,(y-157)/30]},()=>hw)}
 /* ears: a shell that stands off a little behind, and a darker hollow laid on it */
 const ear=(s,x,y,z,r,pic)=>{const g=xf(new T.SphereGeometry(1,14,10),s*x,y,z,r,[-.16,s*.42,s*-.10]),p=g.attributes.position;for(let i=0;i<p.count;i++){q0.fromBufferAttribute(p,i);if(q0.y<y)q0.z+=(q0.y-y)*-.18;shrink(q0).toArray(p.array,i*3)}g.computeVertexNormals();put(g,()=>pic,()=>hw)};
 for(const s of[-1,1])ear(s,8.6,168.4,-2.2,[.9,2.75,1.7],plain);
 const skinOnly=ix.length;for(const s of[-1,1]){ear(s,9.12,168.9,-2.0,[.55,1.75,.95],dim);ear(s,9.3,168.3,-1.55,[.6,.75,.45],plain)};{const g=tubeR('y',[[145,6.8,6.8,-4.4],[150,6.1,6.3,-3.9],[155,5.7,6,-3.2],[163,5.5,6.2,-2.6]],18,3);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);put(g,(x,y)=>y>152.6?dim:plain,(x,y)=>lin(y,[['Neck',153],['Head',160]]))}
 const g=new T.BufferGeometry(),f=(k,a,m)=>g.setAttribute(k,new T.Float32BufferAttribute(a,m));f('position',v,3);f('normal',n,3);f('uv',uv,2);f('skinWeight',sw,4);g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setIndex(ix);const e=g.clone();e.setIndex(ix.slice(0,skinOnly));return[g,e]};
const q0=V(0,0,0);
const head=()=>{
const wK=(x,y)=>lin(y,[['Spine2',148],['Neck',156]]);
/* ---- standing collar, a narrow opening in front, gold flames on it ---- */
{const rc=[[143.6,10.2,9],[147,9.1,8.6],[150.6,8.6,8.6],[154.6,9.2,9.5]],P=rc.map(([y,a,b],i)=>Array.from({length:25},(_,j)=>{const q=mix(.10+.10*i,TAU-.10-.10*i,j/24),u=j/24,e=1-ss(0,.16,min(u,1-u));return[sin(q)*a,y-e*i*.55,cos(q)*b-4.2]}));sheet(P,.9,RED,RED3,wK);cord(P[3],.6,GOLD,wK,G,6);for(const j of[0,24])cord(P.map(r=>r[j]),.55,GOLD,wK,G,6);
 const c=(a,y)=>{const k=(y-143.6)/11;return[sin(a)*(mix(9.6,9,k)+.75),y,cos(a)*(mix(8.8,9.3,k)+.75)-4.2]};for(const s of[-1,1])for(const[a,d]of[[.62,1],[1.25,-1],[1.95,1]])curl((u,y)=>c(s*u/9,y),a*9,149.4,2.1,d>0?-PI/2:PI/2,d*1.05,wK,.36)}
/* ---- hair: black, parted in the middle and swept back off his brow, short enough to show his ears and his neck. Every lock lies beside the next, and only the tips flick out, with embers in them ---- */
add([[xf(new T.SphereGeometry(1,24,12,0,TAU,0,1.72),0,173.4,-2.4,[9.7,12.7,11.6],[-.46,0,0]),HAIR[2]]],wH);
/* a place on his hair: az round him (0 in front, to his left), y high, d off the skin */
const hp=(az,y,d)=>{const a=az*PI/180,b=(1-cos(a))/2,c=y>173?Math.sqrt(max(.02,1-((y-173)/12.9)**2)):1-mix(.05,.34,b)*((173-y)/13);return V(sin(a)*(8.7*c+d),y,-1.8+cos(a)*(11.1*c+d))};
const LK=(r,m,t,w,k=0,fire=0,th=.40)=>{const a=hp(...r),b=hp(...m),c=hp(...t),s0=D.p.length/3;lock(a,b,c,w,HAIR[k],th);if(fire)recolour(s0,a,b,c)};
let q=11;const rd=(a,b)=>{q=q*16807%2147483647;return mix(a,b,q/2147483647)};
/* the back: two layers down to the nape, one over it, and the smooth top */
let nr=0;for(const[y0,y1,y2,d1,d2,st,o,w,f]of[[174,166,160.2,.9,1.9,13.4,0,2.3,1],[179,171,163.8,1.5,2.9,14.4,9,2.6,1],[183.6,176,168,1.3,3.2,17,0,3,0],[185,179.6,173.4,.5,2.5,24,8,3.3,0]])for(let a=114+o*.6;a<=246.1;a+=st)LK([a,y0,.4],[a+rd(-3,3),y1,d1],[a+(a-180)*.10+rd(-7,7),y2+rd(-1.3,1.5),d2+rd(-.5,.5)],w*rd(.85,1.12),rd(0,3.4)|0,f&&nr++%2);
for(const s of[-1,1]){const k=s>0?0:1,L=(r,m,t,...o)=>LK([s*r[0],r[1],r[2]],[s*m[0],m[1],m[2]],[s*t[0],t[1],t[2]],...o);
 /* over his ears */L([92,178,.6],[108,170.6,1.2],[116,162.6,2.2],2.7,k,1);L([64,179,.6],[80,175,1.4],[95,170.6,2.6],2.6,1-k,1);L([100,181,.6],[116,173,1.6],[126,165,2.9],2.9,2);L([88,177.4,.5],[101,171.2,1.2],[107,165.6,2],2,3,1);
 /* the sides, from the parting backwards */L([30,184,.6],[60,178.4,1.3],[82,171.8,3.3],3.4,k);L([46,184.6,.6],[80,178.6,1.3],[103,170.6,3.6],3.4,3*k);
 /* the brow: two broad locks away from the parting, a finer one before them */L([6,183.6,.6],[26,178.9,1.5],[60,170.4,3.5+.2*k],3.2,1-k,1);L([4,183,.5],[15,178.6,1.2],[44,171+.6*k,2.5],2.2,k,1,.36);L([3,182.4,.4],[9,178.4,1],[29,173.2+.5*k,1.5],1.4,3,0,.34);
 /* the top, combed back under the crown */L([10,184.6,.9],[42,185.1,1.7],[84,181.6,1.7],3.4,k);L([60,185.2,.7],[84,183.6,1.5],[106,179.4,1.4],3.5,1-k);L([120,185.4,.6],[128,183,1.5],[134,179.4,1.4],3.6,3*k)}
LK([180,185.6,.6],[180,183,1.4],[178,179,1.4],3.6,1);LK([0,184.9,.7],[60,186,1.2],[160,184.4,1.6],3.2,0);LK([0,184.7,.7],[-60,186,1.2],[-150,184.6,1.5],3.2,1);
/* ---- the crown: thorny branches of gold that wind round his head, and points like flames. Fire burns on it, see CROWN ---- */
{const n=40;for(const s of[1,-1])cord(Array.from({length:n},(_,i)=>{const a=(i/(n-1)*2-1)*PI*.999;return ring(a,s*sin(a*5)*.8,.2*s)}),.72,s>0?GOLD:PALE,wH,G,6);cord(Array.from({length:n},(_,i)=>ring((i/(n-1)*2-1)*PI*.999,-.9)),.5,GOLD2,wH,G,5);
 for(const[a,l,b]of POINT)for(const s of a?[1,-1]:[1]){const p=k=>{const o=ring(s*(a+b*k*k),l*k,.9*k);return o},w=l>6?1.25:.95,R=[];for(let i=0;i<=5;i++){const k=i/5,o=V(...p(k)),t=V(...ring(s*(a+.02),0)).sub(V(...ring(s*(a-.02),0))).normalize(),n=V(sin(s*a),0,cos(s*a)),q=max(.04,w*(1-k)**.8*(1+.5*sin(k*PI)));R.push([[1,0],[0,.62],[-1,0],[0,-.62]].map(([u,v])=>o.clone().addScaledVector(t,u*q).addScaledVector(n,v*q).toArray()))}const g=out(gridG(R,1)).toNonIndexed();g.computeVertexNormals();add([[g,GOLD,G]],wH)}
 for(const s of[1,-1])for(const[a,l,u]of[[.26,2.4,.9],[.72,2.8,.5],[1.12,2.5,.9],[1.55,2.8,.5],[1.98,2.5,.9],[2.45,2.8,.5]]){const p=V(...ring(s*a,.4)),t=V(...ring(s*(a+.12),0)).sub(p).setY(0).normalize(),d=t.multiplyScalar(.8).add(V(sin(s*a)*.5,u,cos(s*a)*.5)).normalize();add([[new T.ConeGeometry(.42,l,5).translate(0,l*.42,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d)).translate(p.x,p.y,p.z),PALE,G]],wH)}
 gem(ring(0,3.1,1.1),[0,.12,1],1,1.7,wH);GEMS=[];add([[xf(flat(new T.OctahedronGeometry(1,0)),...ring(0,3.1,1.7),[.95,1.6,.9]),'#ff9a35',G]],wH)}
};
/* a place on the crown: a round his head, h above its ring, d outwards. It sits a little higher in front */
const ring=(a,h,d=0)=>{const c=cos(a);return[sin(a)*(12.2+d),177.9+h+1.2*c,-2.1+c*(13.1+d)]},POINT=[[0,9.4,0],[.42,6.4,.05],[.86,7.4,.06],[1.32,5.6,.05],[1.8,6.6,.05],[2.3,5.2,.04],[2.8,5.8,.03]];
/* where flames stand on the crown (skeleton, T-pose) and how big they are */
export const CROWN=[[0,9.6,1.25],[.42,6.2,.85],[-.42,6.2,.85],[.86,7.4,1],[-.86,7.4,1],[1.55,5.4,.85],[-1.55,5.4,.85],[2.3,5,.8],[-2.3,5,.8]].map(([a,h,s])=>({p:shrink(V(...ring(a,h-3.2,.5))),s}));
/* ---- his face. shut: 1 with closed lids, 2 only what glows, on black ---- */
const face=shut=>{const c=document.createElement('canvas');c.width=640;c.height=960;const x=c.getContext('2d'),X=v=>320+v*32,Y=v=>(187-v)*32,INK='#1c0f0d',GLOW=shut===2,RAGE=shut===3;x.fillStyle=GLOW?'#000':SKN;x.fillRect(0,0,640,960);x.lineCap=x.lineJoin='round';
 const P=(p,f,s,w)=>{x.beginPath();p.forEach((q,i)=>i?q.length===4?x.quadraticCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3])):x.lineTo(X(q[0]),Y(q[1])):x.moveTo(X(q[0]),Y(q[1])));if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke()}};
 const EY=169.88,iris=(s,a)=>{for(const[r,col]of a){x.fillStyle=col;x.beginPath();x.ellipse(X(s*3.95),Y(EY),r,r*1.08,0,0,7);x.fill()}},lid=s=>P([[s*2.25,169.4],[s*2.9,170.3,s*4.1,170.48],[s*5.3,170.45,s*6.05,170.05],[s*5.2,169.2,s*4.1,169.1],[s*2.9,169.05,s*2.25,169.4]],GLOW?0:'#fbeee0');
 /* fine lines of fire on his brow and cheeks */
 const lines=col=>{for(const s of[-1,1]){const l=(p,w)=>P(p.map(q=>q.map((v,i)=>i%2?v:v*s)),0,col,w);l([[1.7,173.7],[2.6,174.2,3.1,176]],6);l([[2.5,173.5],[3.9,173.9,4.4,175.6]],5);l([[7.6,170.6],[7.9,168.2,6.2,167.5],[5.2,167.1,4.9,166.5]],6);l([[7.9,168.4],[7.3,166.8,6.3,166.4],[5.9,166.1,5.9,165.2]],5);l([[7.7,165.6],[6.6,164.8,6.7,163.2]],5)}P([[0,176.4],[.5,175],[0,173],[-.5,175],[0,176.4]],0,col,6)};
 if(GLOW){lines('#ff9a28');for(const s of[-1,1]){x.save();lid(s);x.clip();iris(s,[[25,'#c8620a'],[18,'#ffc23c']]);x.restore()}}
 else{const D='#dfa27e',D2='#eebb98',D3='#c98764';x.fillStyle='#e0a684';x.fillRect(622,0,18,960);
 /* shade in clean, quiet shapes: under the hair, in the sockets, down one side of the nose, below the nose */
 P([[-9,180],[-9,174],[-6.4,174.6,-4.6,176.2],[-2,177.6,0,176.9],[2,177.6,4.6,176.2],[6.4,174.6,9,174],[9,180]],D2);
 for(const s of[-1,1]){P([[s*1.05,171.2],[s*2.4,171.4,s*4,171.35],[s*2.8,170.9,s*2.1,169.6],[s*1.5,169.6,s*1.05,171.2]],D2);P([[s*8.6,165],[s*7.2,163.4,s*5.3,160.6],[s*6.4,159.6,s*8.6,160]],D2)}
 P([[1.0,170.6],[1.25,168.4,1.5,166.4],[2,165.6,1.7,164.9],[1.1,165.2,.75,165.9],[.75,168.4,1.0,170.6]],D2);
 P([[-1.5,164.8],[0,163.9,1.6,164.8],[.8,164.7,0,164.5],[-.8,164.7,-1.5,164.8]],D);lines('#efac4a');
 for(const s of[-1,1]){const e=(a,b)=>[s*a,b],E=(a,b,c,d)=>[s*a,b,s*c,d];
  if(shut===1)P([e(2.25,169.35),E(4,168.8,6.05,169.6)],0,INK,10);else{x.save();lid(s);x.clip();iris(s,RAGE?[[60,'#ffb52e'],[25,'#ffe27a'],[13,'#fffbe0']]:[[26,'#4f2408'],[23,'#d08416'],[16,'#ffcb48'],[8,'#1f0d05']]);x.fillStyle='#4a1c1055';x.fillRect(X(-9),Y(171),600,20);x.fillStyle='#fff';x.beginPath();x.arc(X(s*3.95-.26),Y(170.12),4.5,0,7);x.fill();x.restore();
   /* the upper lashes, thicker outwards */P([e(2.05,169.2),E(2.85,170.5,4.1,170.75),E(5.4,170.85,6.5,170.35),E(6.2,169.95,5.95,169.9),E(5.2,170.36,4.1,170.38),E(3,170.2,2.05,169.2)],INK,INK,3);P([e(3.2,168.95),E(4.4,168.85,5.7,169.55)],0,'#8f5a40',4);P([e(2.9,170.95),E(4.2,171.35,6,170.95)],0,D3,3.5)}
  /* strong straight brows, low over the eyes */
  if(RAGE){/* drawn down over the nose, with a fold between them, and eyes of nothing but fire */P([e(.75,169.75),E(.7,170.5,1.1,170.95),E(3.6,172.5,5.9,173.8),E(7,173.6,7.7,172.6),E(6.4,172.8,5.5,172.6),E(3.1,171.2,.75,169.75)],INK,INK,5);P([e(.55,171.2),E(.8,171.9,.6,172.7)],0,D3,5)}
  else P([e(1.2,170.9),E(1.0,171.7,1.45,172.05),E(3.8,172.75,5.7,173.1),E(6.9,172.8,7.6,171.6),E(6.4,172.15,5.5,172.05),E(3.2,171.6,1.2,170.9)],INK,INK,5)}
 /* nose and mouth: calm and closed, neither a smile nor a frown */
 P([[-1.35,165],[-1,164.6,-.5,164.75]],0,'#8a4c36',5);P([[1.35,165],[1,164.6,.5,164.75]],0,'#8a4c36',5);
 /* one line for his lips and a short one below, as the Wind Rider has */if(RAGE){P([[-2.6,161.5],[-1.4,162.5,0,162.45],[1.4,162.5,2.6,161.5],[1.5,160.9,0,160.95],[-1.5,160.9,-2.6,161.5]],'#fff3e2','#5e2016',7);P([[-2.3,161.62],[0,161.8,2.3,161.62]],0,'#8a4c36',3)}else P([[-2.2,162],[0,162.22,2.2,162]],0,'#7a3324',8);P([[-.9,160.7],[0,160.5,.9,160.7]],0,'#c98764',6)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};

/* ---- all of it as skinned meshes ---- */
const day={value:1};
export const dress=()=>{const B=mkBuf(),M=mkBuf();D=mkBuf();const paint=mat.clone();paint.onBeforeCompile=mat.onBeforeCompile;into(B);body();into(M);marks();into(D);head();
 /* his own head shape */{const p=V(0,0,0);for(let i=0;i<D.p.length;i+=3){p.fromArray(D.p,i);if(p.y>153&&bi('Head')===D.si[i/3*4]||D.si[i/3*4+1]===bi('Head'))shrink(p).toArray(D.p,i)}}const[fg,fe]=faceG();
 const gB=buf(B),gD=buf(D);wear(paint,kindsOf(gB,gD));const lineM=new T.MeshBasicMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3}),b=[skin(gB,paint),skin(buf(B,1),inkH),skin(buf(M),lineM)],h=[skin(gD,paint),skin(buf(D,1),inkH)],FT=[face(0),face(1)],RAGED=face(3),CALM=FT[0],faceM=new T.MeshToonMaterial({gradientMap:ramp,map:FT[0],emissive:'#ffffff',emissiveMap:face(2),emissiveIntensity:.15}),f=skin(fg,faceM),edge=skin(fe,inkH);/* in the shade his skin stays warm */faceM.onBeforeCompile=q=>{q.uniforms.uDay=day;q.fragmentShader='uniform float uDay;\n'+q.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=max(outgoingLight,diffuseColor.rgb*vec3(.80,.62,.54)*uDay);\n#include <opaque_fragment>')};h.push(f,edge);
 for(const m of[b[0],h[0],f])m.castShadow=m.receiveShadow=true;f.receiveShadow=false;
 /* k: how much fire runs through him, 0 to 1. The lines on his arms and his eyes light up. n: how dark it is outside */
 /* and when he charges a shot, waves of light run down his arm into his hand */const flow={value:0},tick={value:0};lineM.onBeforeCompile=q=>{q.uniforms.uK=flow;q.uniforms.uT=tick;q.vertexShader='varying float vX;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvX=abs(position.x);');q.fragmentShader='uniform float uK,uT;varying float vX;\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n/* the light round the lines is only there while he charges */float hl=step(.9,vColor.b)*step(vColor.r,.1);if(hl>.5&&uK<.12)discard;float wv=pow(.5+.5*sin(vX*.24-uT*9.),3.)*min(1.,uK),kc=clamp(uK*1.6,0.,1.);\n if(hl>.5)diffuseColor.rgb=mix(vec3(1.,.42,.12),vec3(1.,.62,.16),wv);else if(vColor.g>.35)diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.,.80,.16),vec3(1.,1.,.82),max(wv*.8,(uK-1.)*.7)),kc);else diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.10,.01),kc);')};
 const DULL=new T.Color('#e8893a'),HOT=new T.Color('#ffd060');const light=(k,n,charge=0)=>{flow.value=charge;tick.value=ST.time;day.value=1-.55*n;lineM.color.copy(DULL).lerp(HOT,k).multiplyScalar(mix(.62+.38*k,1,1-n*.6));faceM.emissiveIntensity=faceM.map===FT[1]?0:.10+.8*k+.5*charge};
 /* through his own eyes the wings and plates on his shoulders would fill the picture: leave them out */
 const UP=['LeftShoulder','LeftArm','RightShoulder','RightArm','Spine2'].map(bi),IX=b.map(m=>{const g=m.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=[];for(let i=0;i<p.count;i+=3){let w=0,far=0;for(let j=i;j<i+3;j++){for(let n=0;n<4;n++)if(UP.includes(si.getComponent(j,n)))w+=sw.getComponent(j,n)/3;far+=hypot(p.getY(j)-143.4,p.getZ(j)+7)/3}/* the sleeve stays, without the plates of his armour, or one would look into an empty arm */const cc=gB.attributes.color,cloth=p.count===cc.count&&abs(p.getX(i))>BP[bi('LeftForeArm')].x-20&&(cc.getY(i)<cc.getX(i)*.25||cc.getZ(i)>.35);if(cloth||!(w>.5))ix.push(i,i+1,i+2)}return new T.Uint32BufferAttribute(ix,1)});
 let now=false;const eyes=k=>{if(k!==now){now=k;b.forEach((m,i)=>m.geometry.setIndex(k?IX[i]:null))}};
 /* his other face: for the great attack only */const rage=k=>{FT[0]=k?RAGED:CALM};
 return{body:b,head:h,faceM,FT,light,eyes,paint,rage}};
