/* The Flame Prince's clothes, armour and hair, built on the same skeleton as the first hero (centimetres, T-pose), so every move fits him too.
   His cape is in cape.js, his bow in bow.js */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,V} from '../world/palette.js';
import {mat,ramp,wear,kindsOf} from '../world/ink.js';
import {flat} from '../world/kit.js';
import {TOOLS,skin,buf,mkBuf,inkH,bi,BP} from '../world/hero.js';

const {add,into,xf,gridG,out,tubeR,sheet,cord,ribbon,nr2,cr,lin,rig,wT,wA,wL,wF,wH,HR,lock,pol,faceG}=TOOLS,TAU=PI*2;
const RED='#ab2024',RED2='#8a1a20',RED3='#5e1118',GOLD='#e2a53a',GOLD2='#94601c',PALE='#f7d27a',SKN='#ffd3b6',BRN='#6b4228',BRN2='#482a18',BRN3='#875636',TROU='#312e30',TROU2='#201e21',SOLE='#24160f',G=10;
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
band(96.4,105.4,1.5,RED3,0);band(98,103.8,2.3,GOLD);band(97.4,98.4,2.9,PALE);band(103.4,104.4,2.9,PALE);sun([0,100.9,12.2],4.9,16,hips);
for(const s of[-1,1])for(let i=0;i<4;i++)curl((u,y)=>on(u/14*s,y,2.75),8.4+i*5.2,100.9,1.75,i%2?0:PI,i%2?-1.05:1.05,hips,.34,GOLD2);
/* ---- the long skirt of the tunic: two halves, open in front and behind ---- */
for(const s of[-1,1]){const S=s>0?'LeftUpLeg':'RightUpLeg',nA=17,Y=[99.5,94,88,82,76,70.5],L=Y.length-1,w=(x,y)=>{const k=.92*ss(99,84,y);return[['Hips',1-k],[S,k]]};
 const pt=(i,j)=>{const t=i/L,u=j/(nA-1),a=s*mix(.02+.24*t**1.6,PI-.05-.10*t,u),wv=sin(u*19+s)*.6*t;return[sin(a)*(mix(14.6,21.4,t**.42)+wv),Y[i]-t*3.4*(1-u)**4+t*1.2*sin(u*PI),cos(a)*(mix(12.2,18.4,t**.42)+wv)-.5]},P=Y.map((_,i)=>Array.from({length:nA},(_,j)=>pt(i,j)));
 sheet(s>0?[...P].reverse():P,.8,RED,RED3,w);cord(P[L],.66,GOLD,w,G,6);cord(P.map(r=>r[0]),.62,GOLD,w,G,6);cord(P.map(r=>r[nA-1]),.5,GOLD,w,G,5);
 const off=(p,k=.5)=>{const l=hypot(p[0],p[2]);return[p[0]*(1+k/l),p[1],p[2]*(1+k/l)]},sk=(i,j)=>{i=max(0,min(L,i));j=max(0,min(nA-1,j));const a=i|0,b=j|0,A=min(L,a+1),B=min(nA-1,b+1),u=i-a,v=j-b;return off([0,1,2].map(k=>mix(mix(P[a][b][k],P[a][B][k],v),mix(P[A][b][k],P[A][B][k],v),u)))};
 cord(Array.from({length:nA},(_,j)=>sk(L-.42,j)),.24,GOLD,w,G,4);for(const j of[4.4,8.2,12])cord(P.map((_,i)=>sk(i,j)),.26,j>5&&j<9?GOLD:RED3,w,j>5&&j<9?G:0,4);
 /* flames that climb up the front edge */
 const f=(q,r)=>stroke(q.map(([i,j])=>sk(i,j)),r,w);f([[4.5,.5],[3.8,1.9],[2.9,1.6],[1.9,.7]],.46);f([[4.5,.9],[4.1,2.7],[3.4,3.1],[3.0,2.5],[3.3,2.0]],.42);f([[4.4,1.8],[4.3,3.3],[3.9,3.7],[3.7,3.2]],.34);f([[3.2,.5],[2.6,1.3],[2.0,1.5],[1.8,1.1]],.34);f([[2.2,.4],[1.5,.9],[.8,.6]],.32);f([[4.5,9],[4.0,10],[4.0,11],[4.4,10.7]],.32);f([[4.5,8.6],[3.9,8.0],[3.2,8.2]],.32)}
/* ---- arms. His right one is bare from the elbow of the short sleeve, so that the fire in it shows; the left has a long sleeve ---- */
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wA(S),X=R=>R.map(r=>[r[0]*s,...r.slice(1)]),AR=(R,c,w=W,N=16,k=0)=>add([[tubeR('x',X(R),N,3),c,k]],w);
 if(s<0){AR([[24,6.6,6.8],[29,7,7.2],[33,7.1,7.5,143.8],[37,6.7,7,143.8],[41,5.8,6.1],[45,5.7,5.9],[49,5.9,5.9],[54,5.3,5.2],[62,4.2,4.2],[70,3.4,4]],SKN);AR([[8,8.2,8,141.5,-5.5],[13,8.6,8.4,142.6,-6.3],[18,8.6,8.4],[26,8.2,8.5],[32,8.3,8.7],[33.4,7.6,8]],RED);AR([[31.6,8.2,8.5],[32,9,9.3],[33.8,9,9.3],[34.2,7.4,7.7]],BRN2,W,16)}
 else{AR([[8,8.2,8,141.5,-5.5],[13,8.6,8.4,142.6,-6.3],[18,8.6,8.4],[26,8,8.3],[33,7.8,8.2,143.7],[39,7.2,7.5],[43,7,7.2],[47,7.3,7.3],[50,6.6,6.6]],RED);AR([[50,5.6,5.6],[62,4.2,4.2],[70,3.4,4]],SKN)}
 /* bracer: gold that covers the whole forearm, a stone near the elbow, leather straps below */
 const top=(x,a,q)=>[x*s,144.1+cos(a)*q,-7.1+sin(a)*q],xs=[44.4,46.6,51,56,61,65.4,67.6],r=[8.1,7.7,7.3,6.6,5.9,5.7,6.2];AR([[45.4,5.8,5.9],[46.4,6.5,6.6],[55,5.9,6],[64,4.8,4.9],[67,4.8,5],[68,4,4.3]],BRN);for(const x of[50,56,62])AR([[x-.9,5.5-(x-50)*.08,5.6-(x-50)*.08],[x-.7,6.8-(x-50)*.08,6.9-(x-50)*.08],[x+.7,6.8-(x-50)*.08,6.9-(x-50)*.08],[x+.9,5.5-(x-50)*.08,5.6-(x-50)*.08]],BRN2);
 {const P=xs.map((x,i)=>Array.from({length:15},(_,j)=>{const u=j/7-1;return top(x+(i===0?3.4*abs(u)**1.5-1.6*(1-abs(u)):i===6?-1.8*u*u:0),u*1.75,r[i])}));sheet(s>0?[...P].reverse():P,.8,GOLD,GOLD2,W,G);cord(P[0],.62,PALE,W,G,6);cord(P[6],.62,PALE,W,G,6);for(const j of[0,14])cord(P.map(q=>q[j]),.46,PALE,W,G,5);
  const R=x=>mix(8.1,6.05,(x-45)/19),br=(u,x)=>top(x,u/6.6,R(x));gem(top(49.4,0,7.7),[0,1,0],1.6,2.1,W);
  for(const q of[-1,1]){const f=(p,t)=>stroke(p.map(([x,u])=>br(q*u,x)),t,W,GOLD2);f([[53,.3],[56,2.6],[59,3.4],[61,2.2],[60,.9]],.36);f([[54.6,.2],[59,1.0],[64.6,.2]],.32);f([[48,3.4],[51,4.6],[54.4,5.6],[56,4.6]],.34);f([[57,5.8],[60.6,5.6],[63.6,3.6],[63,2]],.32)}}
 /* hands */
 AR([[68.4,3.6,4.2],[71,3.3,4.6],[75,3,5.4,144,-7.3],[80,2.6,5.3,143.8,-7.4],[82,2.1,4.8,143.7,-7.5]],SKN);
 for(const[f,r]of[['Thumb',1.45],['Index',1.16],['Middle',1.21],['Ring',1.16],['Pinky',1.02]])for(let k=1;k<4;k++){const a=BP[bi(S+'Hand'+f+k)],b=BP[bi(S+'Hand'+f+(k+1))],m=a.clone().add(b).multiplyScalar(.5),l=a.distanceTo(b),R=r*(1-(k-1)*.1)*(f==='Thumb'&&k===1?1.35:1);add([[new T.CapsuleGeometry(R,l*.95,4,8).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())).translate(m.x,m.y,m.z),SKN]],rig(S+'Hand'+f+k))}
 /* ---- shoulder armour: a great dome and two plates below it, all with a bright rim ---- */
 const cap=(xs,rs,am,w,yo,rim,dip=1.9)=>{const N=19,P=xs.map((x,i)=>Array.from({length:N},(_,j)=>{const u=j/(N-1)*2-1,a=u*am;return[x*s+(i===xs.length-1?s*dip*(1-u*u):0),143.2+yo+cos(a)*rs[i],-7+sin(a)*rs[i]*1.06]}));sheet(s>0?[...P].reverse():P,.9,GOLD,GOLD2,w,G);cord(P[xs.length-1],rim,PALE,w,G,6);for(const j of[0,N-1])cord(P.map(r=>r[j]),rim*.85,PALE,w,G,5);return P};
 const w1=rig([S+'Shoulder',.55],[S+'Arm',.45]),w2=rig(S+'Arm');
 cap([27,31,34.6],[11.6,11.4,10.7],1.45,w2,0,.62);cap([21.5,26,30.4],[13.2,12.9,12],1.56,w2,.2,.66);const D0=cap([7.6,10.6,14.6,19,23,25.6],[7.4,11.4,13.7,14.4,14,13.5],1.66,w1,.4,.78,2.4);cord(D0[0],.7,PALE,w1,G,6);
 /* its engraving: a flame that opens to both sides, and curls */
 const dm=(u,x)=>{const q=x<14.6?mix(11.4,13.7,(x-10.6)/4):x<19?mix(13.7,14.4,(x-14.6)/4.4):mix(14.4,14,(x-19)/4),a=u/13;return[x*s,143.6+cos(a)*(q+.25),-7+sin(a)*(q+.25)*1.06]};
 for(const q of[-1,1]){const f=(p,t)=>stroke(p.map(([u,x])=>dm(q*u,x)),t,w1,GOLD2);f([[.4,22.6],[3.4,20.6],[5.6,17],[4.6,13.8],[2.6,14.6],[3,16.4]],.42);f([[1.4,22.8],[6,21.8],[9.4,19],[10.4,15.6],[8.6,14.4],[7.8,16.2]],.42);f([[5.4,22.9],[10,22.4],[13.6,20.2],[14.6,17.6],[13,17.2]],.38);f([[.3,19],[1.2,16.6],[.3,13]],.36)}
 /* the clasp that holds the cape */gem([s*13.8,138.6,9.4],[s*.42,.12,1],2.5,3.1,rig('Spine2'))}
/* ---- legs: dark trousers, a little wide over the boots, with a gold seam ---- */
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wL(S),X=8.2*s,LR=(R,c,w=W,N=18,k=0)=>add([[tubeR('y',R.map(r=>[r[0],r[1],r[2],r[3]||0,r[4]??X]),N,3),c,k]],w),gw=rig(S+'Leg');
 LR([[42,6.4,7.4,-.8],[46,7.4,8.6,-.4],[49.4,9,10,.1],[52.6,9.2,10.4,.4],[57,8.3,9.6,.5],[64,8.5,9.6,.2],[73,9.2,10.4,0],[84,7.6,8.8,-.4],[93,6.6,7.8,-.6,X*.86],[100,7.4,8.2,-.5,X*.78]],TROU);
 for(const a of[.62,1.5])cord([53,62,72,84,93].map((y,i)=>[X+s*sin(a)*([9.2,8.5,9.0,8.8,8.1][i]+.05),y,cos(a)*([10.3,9.5,10.2,10,9.5][i]+.1)+.1]),.27,GOLD,W,G,4);
 /* boots of brown leather up to the knee, the top folded over */
 LR([[5.5,5,6,-3.2],[9.5,5.3,6.6,-3.1],[14,5.4,6.8,-3],[20,6.1,7.4,-2.5],[28,7.2,8.5,-1.8],[36,7.8,9,-1.1],[42,8,9.2,-.6],[45,8.2,9.4,-.4],[46,7,8,-.4]],BRN,gw);
 {const nt=a=>5.6*max(0,1-abs(a)/.5),R=[[47.6,9.4,10.8,-.2],[44.6,9.3,10.7,-.4],[40.4,8.8,10.2,-.8]],P=R.map((r,i)=>Array.from({length:25},(_,j)=>{const a=(j/24-.5)*TAU;return[X+sin(a)*r[1],r[0]+(i===2?1.6*sin(a*1.5)**2-nt(a)*.35:nt(a)*.25),r[3]+cos(a)*r[2]]}));sheet(P,.9,BRN3,BRN2,gw);cord(P[0],.42,BRN2,gw,0,5);cord(P[2],.42,BRN2,gw,0,5)}
 /* the pointed plate on the knee, and the ornament that runs down from it */
 const fr=(u,y)=>{const t=(y-9.5)/33,a=u/8;return[X+sin(a)*(mix(5.4,8.1,t)+.35),y,mix(-3,-.6,t)+cos(a)*(mix(6.7,9.3,t)+.35)]};
 {const q=(k,o)=>[[0,54],[4.6,47.4],[0,37.6],[-4.6,47.4]].map(([u,y])=>[X+u*k,47+(y-47)*k,10.6+o-abs(u)*k*.34-(y<47?.9*k:0)]),A=q(1,0),B=q(.66,1.5),g=(l,c)=>{const v=l.flat(2),h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(v,3));h.computeVertexNormals();add([[h,c,G]],gw)};for(let i=0;i<4;i++){const j=(i+1)%4;g([[A[j],A[i],B[i]],[A[j],B[i],B[j]]].flat(),i%2?GOLD:PALE)}g([B[1],B[0],B[2],B[0],B[3],B[2]].map(p=>p),GOLD);cord([...A,A[0]].map((p,i)=>p),.5,PALE,gw,G,5)}
 for(const q of[-1,1]){const f=(p,t)=>stroke(p.map(([u,y])=>fr(q*u,y)),t,gw);f([[.3,36],[2.8,34],[4.6,30.4],[3.6,27.6],[2,29]],.46);f([[.4,32],[2.2,28],[1.6,23],[.3,18]],.46);f([[.5,27],[3,23.6],[3.6,20],[2.4,18.6]],.38);f([[5.8,38],[7.2,33],[6.2,26],[4.6,20]],.32)}
 cord([36,30,24,17].map(y=>fr(0,y)),.42,GOLD,gw,G,5);
 /* buckle strap round the calf, and the gold edge above the shoe */
 LR([[23.4,6.4,7.8,-2.2],[23.6,7.2,8.6,-2.2],[25.6,7.3,8.8,-2],[25.8,6.6,8,-2]],BRN2,gw);{const P=[[8.6,6.3,7.6,-3.1],[11.4,6.2,7.5,-3.1]].map((r,i)=>Array.from({length:21},(_,j)=>{const a=j/20*TAU;return[X+sin(a)*r[1],r[0]+(i?2.2*max(0,cos(a))**6:-1.4*max(0,cos(a))**6),r[3]+cos(a)*r[2]]}));sheet(P,.7,GOLD,GOLD2,gw,G);cord(P[0],.36,PALE,gw,G,5);cord(P[1],.36,PALE,gw,G,5)}
 /* shoes */
 const F=(R,c,w=wF(S))=>add([[tubeR('z',R.map(r=>[...r,X]),14,3),c]],w);F([[-10.4,3.3,3,4],[-8.5,4.5,4.8,5],[-3,5,6.4,6.6],[2,5.1,5.8,6.2],[7,5.3,4.5,4.9],[12,5.1,3.6,3.9],[16,4.1,2.8,3.1],[18.8,2,1.4,2.2]],BRN);F([[-11,3.8,1.1,1],[-8,4.9,1.3,1.1],[0,4.8,1.3,1.1],[8,5.7,1.3,1.1],[14,5.3,1.3,1.1],[19.4,2.4,1.1,1]],SOLE);
 {const w=rig(S+'Foot'),Q=[0,.5,1].map(t=>Array.from({length:11},(_,j)=>{const a=mix(-1.5,1.5,j/10),z=mix(-1,4.6,t),k=1-.15*t;return[X+sin(a)*6*k,6.2+cos(a)*6.9*k-1.7*t,z]}));sheet(Q,.7,GOLD,GOLD2,w,G);cord(Q[0],.42,PALE,w,G,5);cord(Q[2],.42,PALE,w,G,5);for(const q of[-1,1])stroke([[.2,.3],[.9,.35],[1,.7],[.5,.72]].map(([a,t])=>[X+sin(q*a)*6.3*(1-.15*t),6.2+cos(a)*7.2*(1-.15*t)-1.7*t,mix(-1,4.6,t)]),.3,w,GOLD2);cord([[-4.4,3.6,11.4],[-2.6,6.6,11],[0,7.7,10.8],[2.6,6.6,11],[4.4,3.6,11.4]].map(([a,y,z])=>[X+a,y,z]),.3,BRN2,wF(S),0,4)}}
};
/* ---- what glows: the fire in his arms and the stones. A paint of its own, because it lights up when he calls the fire ---- */
const marks=()=>{const C='#ffdca0';for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wA(S);
 if(s<0){const R=x=>x<33?7.15:x<37?mix(7.2,6.8,(x-33)/4):x<41?mix(6.8,5.95,(x-37)/4):5.85,at=(x,a)=>{const r=R(x)+.06;return[x*s,(x>30&&x<38?143.85:144.1)+cos(a)*r,-7.1+sin(a)*r*1.03]};
 for(const o of[-1.35,.25,1.75]){const c=(p,t)=>cord(p.map(([x,a])=>at(x,a+o)),t,C,W,0,5,t*.3);c([[34.6,0],[36.2,.40],[38.4,.38],[40.4,.02],[42.4,-.06],[44.4,.22]],.36);c([[36,.38],[37.2,.82],[39.4,1],[41.2,.76],[40.2,.56]],.30);c([[40.2,.04],[41.4,-.42],[43.6,-.52],[44.6,-.28]],.28);c([[35,.1],[36.6,-.24],[38.6,-.26]],.26)}}
 /* over the backs of the hands and up the fingers */const hw=rig(S+'Hand'),h=(p,t)=>cord(p.map(([x,y,z])=>[x*s,y,z]),t,C,hw,0,5,t*.4);h([[68.8,147.7,-7],[72,147.3,-6.2],[75,147,-7.6],[78,146.8,-7],[81,146.2,-7.2]],.32);h([[72,147.3,-6.2],[75,146.9,-4.4],[79.4,146,-3.8]],.28);h([[73.4,147.2,-7],[76,146.8,-9.4],[80,146,-10]],.28)}
 for(const f of GEMS)f();GEMS=[]};

const HAIR=['#1d1717','#2a2020','#130f10','#3d2c28'],FIRE=['#e2601a','#f08a2a'];
let D;const recolour=(s0,a,b,c)=>{/* the ends of his hair glow like embers */const L1=a.distanceTo(b),L=L1+b.distanceTo(c),C0=new T.Color('#7c2410'),C1=new T.Color(FIRE[0]),C2=new T.Color(FIRE[1]),k=new T.Color();for(let i=s0;i<D.p.length/3;i++){const p=V(D.p[i*3],D.p[i*3+1],D.p[i*3+2]),t=1-p.distanceTo(c)/L;if(p.distanceTo(a)<L1*.9||t<.62)continue;k.setRGB(D.c[i*3],D.c[i*3+1],D.c[i*3+2]);if(t<.74)k.lerp(C0,(t-.62)/.12);else if(t<.86)k.copy(C0).lerp(C1,(t-.74)/.12);else k.copy(C1).lerp(C2,(t-.86)/.14);D.c[i*3]=k.r;D.c[i*3+1]=k.g;D.c[i*3+2]=k.b}};
/* how his head differs from the first hero's: a smaller and longer one for a grown man, narrower towards the chin */
const PV=[0,155.5,-2.6],shrink=p=>{const k=ss(153,160,p.y),t=(v,i,s)=>PV[i]+(v-PV[i])*mix(1,s,k);return p.set(t(p.x,0,.875),t(p.y,1,.93),t(p.z,2,.9))};
const jaw=p=>{const f=ss(-2,5,p.z);p.x*=1-.05*ss(170,161.5,p.y)+.07*ss(164.5,160.5,p.y)*ss(158.4,159.6,p.y)*ss(1.5,5,abs(p.x));p.z+=f*(1.05*ss(163.5,159.5,p.y)*ss(4,0,abs(p.x))+.35*max(0,1-abs(p.y-172)/1.8)-.55*max(0,1-hypot((abs(p.x)-3.6)/2.4,(p.y-169)/1.6)));return p};
const head=()=>{
const wN=(x,y)=>lin(y,[['Neck',153],['Head',160]]),wK=(x,y)=>lin(y,[['Spine2',148],['Neck',156]]);
add([[tubeR('y',[[145,6.8,6.8,-4.4],[150,6.1,6.3,-3.9],[155,5.9,6.2,-3.2],[162,6,6.6,-2.4]],16,3),SKN]],wN);
/* ---- standing collar, a narrow opening in front, gold flames on it ---- */
{const rc=[[143.6,10.2,9],[147,9.1,8.6],[150.6,8.6,8.6],[154.6,9.2,9.5]],P=rc.map(([y,a,b],i)=>Array.from({length:25},(_,j)=>{const q=mix(.10+.10*i,TAU-.10-.10*i,j/24),u=j/24,e=1-ss(0,.16,min(u,1-u));return[sin(q)*a,y-e*i*.55,cos(q)*b-4.2]}));sheet(P,.9,RED,RED3,wK);cord(P[3],.6,GOLD,wK,G,6);for(const j of[0,24])cord(P.map(r=>r[j]),.55,GOLD,wK,G,6);
 const c=(a,y)=>{const k=(y-143.6)/11;return[sin(a)*(mix(9.6,9,k)+.75),y,cos(a)*(mix(8.8,9.3,k)+.75)-4.2]};for(const s of[-1,1])for(const[a,d]of[[.62,1],[1.25,-1],[1.95,1]])curl((u,y)=>c(s*u/9,y),a*9,149.4,2.1,d>0?-PI/2:PI/2,d*1.05,wK,.36)}
for(const s of[-1,1])add([[xf(new T.SphereGeometry(1,10,8),s*8.9,168.4,-1.6,[1.2,2.8,1.9],[0,s*.3,0]),SKN]],wH);
/* nose: a ridge with a clear tip */
{const P=[[172.2,.6,.15],[170.4,.62,.65],[168.4,.78,1.25],[166.6,1.05,1.95],[165.5,1.45,2.05],[164.8,1.25,1],[164.5,.8,.1]].map(([y,w,p])=>[[-1,-.4],[-.62,p*.72],[0,p],[.62,p*.72],[1,-.4]].map(([u,z])=>[u*w,y,8.75+z]));add([[out(gridG(P)),SKN]],wH)}
/* ---- hair: black, thick and windblown, down to the nape, with ends of fire ---- */
add([[xf(new T.SphereGeometry(1,20,12,0,TAU,0,1.8),0,173.6,-2.6,[10,12.9,11.6],[-.52,0,0]),HAIR[2]]],wH);
const LK=(r,m,t,w,k=0,th,fire=0)=>{const a=pol(...r),b=pol(...m),c=pol(...t),s0=D.p.length/3;lock(a,b,c,w,HAIR[k],th);if(fire)recolour(s0,a,b,c)};
for(const L of[
 /* parted in the middle, swept off the brow and down both sides of his face, the tips flicked out */
 [[4,60],[-14,47,1.36],[-44,14,1.38],3.8,0],[[8,60],[22,47,1.36],[50,14,1.38],3.8,1],[[0,64],[-26,50,1.38],[-58,4,1.52],4.2,3],[[12,64],[34,50,1.38],[64,2,1.52],4.2,0],
 [[4,61],[-7,46,1.32],[-29,20,1.24],2.6,1,.42],[[8,61],[15,46,1.32],[37,19,1.24],2.6,0,.42],[[2,62],[-18,42,1.33],[-42,0,1.36],2.3,3,.42,1],[[10,62],[26,42,1.33],[50,-2,1.36],2.3,1,.42,1],
 [[-20,60],[-46,32,1.35],[-68,-22,1.62],3.2,0,.42,1],[[28,60],[54,32,1.35],[74,-24,1.64],3.2,3,.42,1],
 [[-54,52],[-74,16,1.30],[-86,-34,1.74],4,1,.42,1],[[54,52],[74,16,1.30],[88,-32,1.74],4,0,.42,1],[[-70,46],[-92,6,1.32],[-108,-30,1.98],4.3,0,.42,1],[[70,46],[92,6,1.32],[110,-28,1.96],4.3,1,.42,1],
 /* the crown of the head, with many that stand off */
 [[-30,80],[-50,62,1.27],[-84,30,1.62],4.2,1],[[30,80],[52,62,1.27],[88,32,1.64],4.3,0],[[-8,84],[-24,72,1.31],[-54,54,1.58],3.6,3],[[12,82],[22,72,1.31],[58,56,1.60],3.6,1],[[80,78],[94,50,1.24],[112,16,1.62],4.5,3],[[-80,78],[-96,50,1.24],[-114,16,1.62],4.5,0],[[130,80],[138,54,1.24],[146,14,1.70],4.7,1],[[-130,80],[-138,54,1.24],[-146,16,1.72],4.7,0],[[180,82],[178,58,1.24],[172,20,1.70],4.8,0],[[60,84],[70,70,1.27],[100,46,1.66],3.7,0],[[-60,84],[-70,70,1.27],[-104,48,1.64],3.7,1],[[150,84],[154,74,1.27],[162,46,1.66],3.9,3],[[-150,84],[-156,74,1.27],[-164,54,1.56],3.8,0],[[0,88],[14,80,1.32],[30,66,1.52],2.8,1],[[0,88],[-10,82,1.32],[-30,70,1.50],2.8,3],
 /* the brow under the crown */[[0,70],[-8,56,1.24],[-22,36,1.18],3.4,0],[[8,70],[18,56,1.24],[30,36,1.18],3.4,2]])LK(...L);
let q=7;const rd=(a,b)=>{q=q*16807%2147483647;return mix(a,b,q/2147483647)};
for(const[el,te,r,st,o,w,f]of[[54,6,1.50,25,0,4.2,0],[30,-16,1.52,23,11,4.1,0],[4,-32,1.78,24,3,4.9,1],[-10,-48,2.22,27,12,4.6,1]])for(let a=106+o*.5;a<=254;a+=st)LK([a,el],[a+rd(-4,4),(el+te)/2+4,1.27],[a+(a-180)*.13+rd(-12,12),te+rd(-7,11),r+rd(-.06,.2)],w*rd(.8,1.1),rd(0,3.6)|0,.42,f);
/* ---- the crown: thorny branches of gold that wind round his head, and points like flames. Fire burns on it, see CROWN ---- */
{const n=40;for(const s of[1,-1])cord(Array.from({length:n},(_,i)=>{const a=(i/(n-1)*2-1)*PI*.999;return ring(a,s*sin(a*5)*.8,.2*s)}),.72,s>0?GOLD:PALE,wH,G,6);cord(Array.from({length:n},(_,i)=>ring((i/(n-1)*2-1)*PI*.999,-.9)),.5,GOLD2,wH,G,5);
 for(const[a,l,b]of POINT)for(const s of a?[1,-1]:[1]){const p=k=>{const o=ring(s*(a+b*k*k),l*k,.9*k);return o},w=l>6?1.25:.95,R=[];for(let i=0;i<=5;i++){const k=i/5,o=V(...p(k)),t=V(...ring(s*(a+.02),0)).sub(V(...ring(s*(a-.02),0))).normalize(),n=V(sin(s*a),0,cos(s*a)),q=max(.04,w*(1-k)**.8*(1+.5*sin(k*PI)));R.push([[1,0],[0,.62],[-1,0],[0,-.62]].map(([u,v])=>o.clone().addScaledVector(t,u*q).addScaledVector(n,v*q).toArray()))}const g=out(gridG(R,1)).toNonIndexed();g.computeVertexNormals();add([[g,GOLD,G]],wH)}
 for(const s of[1,-1])for(const[a,l,u]of[[.26,2.4,.9],[.72,2.8,.5],[1.12,2.5,.9],[1.55,2.8,.5],[1.98,2.5,.9],[2.45,2.8,.5]]){const p=V(...ring(s*a,.4)),t=V(...ring(s*(a+.12),0)).sub(p).setY(0).normalize(),d=t.multiplyScalar(.8).add(V(sin(s*a)*.5,u,cos(s*a)*.5)).normalize();add([[new T.ConeGeometry(.42,l,5).translate(0,l*.42,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d)).translate(p.x,p.y,p.z),PALE,G]],wH)}
 gem(ring(0,3.1,1.1),[0,.12,1],1,1.7,wH);GEMS=[];add([[xf(flat(new T.OctahedronGeometry(1,0)),...ring(0,3.1,1.7),[.95,1.6,.9]),'#ff9a35',G]],wH)}
};
/* a place on the crown: a round his head, h above its ring, d outwards. It sits a little higher in front */
const ring=(a,h,d=0)=>{const c=cos(a);return[sin(a)*(12.1+d),177.5+h+1.0*c,-2+c*(12.9+d)]},POINT=[[0,9.4,0],[.42,6.4,.05],[.86,7.4,.06],[1.32,5.6,.05],[1.8,6.6,.05],[2.3,5.2,.04],[2.8,5.8,.03]];
/* where flames stand on the crown (skeleton, T-pose) and how big they are */
export const CROWN=[[0,9.6,1.25],[.42,6.2,.85],[-.42,6.2,.85],[.86,7.4,1],[-.86,7.4,1],[1.55,5.4,.85],[-1.55,5.4,.85],[2.3,5,.8],[-2.3,5,.8]].map(([a,h,s])=>({p:shrink(V(...ring(a,h-3.2,.5))),s}));
/* ---- his face. shut: 1 with closed lids, 2 only what glows, on black ---- */
const face=shut=>{const c=document.createElement('canvas');c.width=640;c.height=960;const x=c.getContext('2d'),X=v=>320+v*32,Y=v=>(187-v)*32,INK='#1c0f0d',GLOW=shut===2;x.fillStyle=GLOW?'#000':SKN;x.fillRect(0,0,640,960);x.lineCap=x.lineJoin='round';
 const P=(p,f,s,w)=>{x.beginPath();p.forEach((q,i)=>i?q.length===4?x.quadraticCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3])):x.lineTo(X(q[0]),Y(q[1])):x.moveTo(X(q[0]),Y(q[1])));if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke()}};
 const EY=168.75,iris=(s,a)=>{for(const[r,col]of a){x.fillStyle=col;x.beginPath();x.ellipse(X(s*3.72),Y(EY+.05),r,r*1.1,0,0,7);x.fill()}},lid=s=>P([[s*1.95,168.25],[s*2.7,169.35,s*4.1,169.5],[s*5.3,169.5,s*5.95,169.05],[s*5.1,168.1,s*3.9,167.95],[s*2.7,167.9,s*1.95,168.25]],GLOW?0:'#fdf3e6');
 /* fine lines of fire on his brow and cheeks */
 const lines=col=>{for(const s of[-1,1]){const l=(p,w)=>P(p.map(q=>q.map((v,i)=>i%2?v:v*s)),0,col,w);l([[.5,174.2],[1.5,175.4,1.3,177]],5);l([[1.4,173.6],[3.4,175,3.2,177]],5);l([[2.6,174],[4.8,174.6,5.4,176.4]],4);l([[8.6,171.4],[7.2,169.4,6.8,166.8],[6.5,164.8,5.2,163.9]],6);l([[8.6,168.4],[7.8,166.6,7.9,164.6],[7.6,163,6.6,162.4]],5);l([[6.8,166.8],[5.8,166.2,5.2,166.6]],4);l([[8.4,173.4],[7.4,173.8,6.8,175.2]],4)}P([[0,176.6],[.55,175.2],[0,173.6],[-.55,175.2],[0,176.6]],0,col,5)};
 if(GLOW){lines('#ff9a28');for(const s of[-1,1]){x.save();lid(s);x.clip();iris(s,[[27,'#c8620a'],[20,'#ffc23c']]);x.restore()}}
 else{const D='#d99b75',D2='#e6b18c';/* shade in clean shapes: under the hair, the sockets, beside the nose, below the cheekbones, the lip and the chin */
 P([[-10,182],[-10,176.6],[-5,175.4,0,176.6],[5,175.4,10,176.6],[10,182]],D2);for(const s of[-1,1]){P([[s*1.15,170.9],[s*2.2,170.6,s*3.2,170.7],[s*2,170,s*1.75,168.9],[s*1.3,167.6,s*1.45,166.2],[s*.9,168.6,s*1.15,170.9]],D);P([[s*10,169],[s*8.6,166.6,s*5.2,163.6],[s*6.6,162.6,s*6.4,160.6],[s*8,159,s*10,159]],D2);P([[s*10,166.5],[s*8.2,164.4,s*6.9,162.2],[s*7.4,160.4,s*10,159]],D);P([[s*2.5,167.35],[s*4,166.95,s*5.4,167.65]],0,D,5)}
 P([[-1.7,161.15],[0,160.35,1.7,161.15],[0,160.0,-1.7,161.15]],D);P([[-4.5,158.6],[0,157.9,4.5,158.6],[4,156],[-4,156]],D);lines('#eda33c');
 for(const s of[-1,1]){const e=(a,b)=>[s*a,b],E=(a,b,c,d)=>[s*a,b,s*c,d];
  if(shut)P([e(2,168.3),E(3.8,167.6,5.9,168.7)],0,INK,11);else{x.save();lid(s);x.clip();iris(s,[[29,'#5e2a08'],[25,'#cf7a12'],[18,'#f7b636'],[9,'#1f0d05']]);x.fillStyle='#3a140a55';x.fillRect(X(-9),Y(169.7),600,15);x.fillStyle='#fff';x.beginPath();x.arc(X(s*3.72-.28),Y(169.02),5,0,7);x.fill();x.restore();
   P([e(1.8,168.3),E(2.7,169.5,4.1,169.68),E(5.4,169.7,6.35,169.3)],0,INK,13);P([e(5.7,169.4),E(6.3,169.5,6.6,169.9)],0,INK,7);P([e(3,167.75),E(4.1,167.6,5.2,168)],0,'#8a5238',4);P([e(2.5,170.35),E(4,170.6,5.7,170.2)],0,D,4)}
  /* strong brows, drawn together a little */
  P([e(1.2,170.8),E(3.4,171.75,6.1,171.95),E(7,171.7,7.6,170.9),E(6.6,171.15,5.6,171.0),E(3.2,170.75,1.25,169.75)],INK,INK,7)}
 /* nose and mouth: straight, with a hint of a smile at one corner */
 P([[-.9,164.75],[-.4,164.4,0,164.55],[.4,164.4,.9,164.75]],0,'#a5674a',5);
 P([[-2.4,162.3],[-.6,162.85,0,162.68],[.6,162.85,2.4,162.3],[1,161.65,0,161.6],[-1,161.65,-2.5,162.5]],'#d6977a');P([[-2.6,162.2],[-1,162.5,0,162.34],[1,162.5,2.6,162.2]],0,'#6e3226',8);P([[-1.2,161.55],[0,161.25,1.2,161.55]],0,'#b87258',5)}
 /* under the crown his hair begins */P([[-10,190],[-10,176.2],[-7,176.9],[-5.4,176.4],[-3.4,177.5],[-1.6,177],[0,177.9],[1.6,177],[3.4,177.5],[5.4,176.4],[7,176.9],[10,176.2],[10,190]],GLOW?'#000':HAIR[2]);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};

/* ---- all of it as skinned meshes ---- */
const day={value:1};
export const dress=()=>{const B=mkBuf(),M=mkBuf();D=mkBuf();const paint=mat.clone();paint.onBeforeCompile=mat.onBeforeCompile;into(B);body();into(M);marks();into(D);head();
 /* his own head shape */{const p=V(0,0,0);for(let i=0;i<D.p.length;i+=3){p.fromArray(D.p,i);if(p.y>153&&bi('Head')===D.si[i/3*4]||D.si[i/3*4+1]===bi('Head'))shrink(p).toArray(D.p,i)}}const fg=faceG.clone();{const a=fg.attributes.position,p=V(0,0,0);for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i);shrink(jaw(p));a.setXYZ(i,p.x,p.y,p.z)}fg.computeVertexNormals()}
 const gB=buf(B),gD=buf(D);wear(paint,kindsOf(gB,gD));const lineM=new T.MeshBasicMaterial({vertexColors:true}),b=[skin(gB,paint),skin(buf(B,1),inkH),skin(buf(M),lineM)],h=[skin(gD,paint),skin(buf(D,1),inkH)],FT=[face(0),face(1)],faceM=new T.MeshToonMaterial({gradientMap:ramp,map:FT[0],emissive:'#ffffff',emissiveMap:face(2),emissiveIntensity:.15}),f=skin(fg,faceM);/* in the shade his skin stays warm */faceM.onBeforeCompile=q=>{q.uniforms.uDay=day;q.fragmentShader='uniform float uDay;\n'+q.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=max(outgoingLight,diffuseColor.rgb*vec3(.80,.62,.54)*uDay);\n#include <opaque_fragment>')};h.push(f);
 for(const m of[b[0],h[0],f])m.castShadow=m.receiveShadow=true;f.receiveShadow=false;
 /* k: how much fire runs through him, 0 to 1. The lines on his arms and his eyes light up. n: how dark it is outside */
 const DULL=new T.Color('#e09a4a'),HOT=new T.Color('#ffffff');const light=(k,n)=>{day.value=1-.55*n;lineM.color.copy(DULL).lerp(HOT,k).multiplyScalar(mix(.62+.38*k,1,1-n*.6));faceM.emissiveIntensity=faceM.map===FT[1]?0:.10+.8*k};
 /* through his own eyes the wings and plates on his shoulders would fill the picture: leave them out */
 const UP=['LeftShoulder','LeftArm','RightShoulder','RightArm','Spine2'].map(bi),IX=b.map(m=>{const g=m.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=[];for(let i=0;i<p.count;i+=3){let w=0,far=0;for(let j=i;j<i+3;j++){for(let n=0;n<4;n++)if(UP.includes(si.getComponent(j,n)))w+=sw.getComponent(j,n)/3;far+=hypot(p.getY(j)-143.4,p.getZ(j)+7)/3}/* the sleeve stays, without the plates of his armour, or one would look into an empty arm */const cc=gB.attributes.color,cloth=p.count===cc.count&&abs(p.getX(i))>BP[bi('LeftForeArm')].x-20&&cc.getY(i)<cc.getX(i)*.25;if(cloth||!(w>.5))ix.push(i,i+1,i+2)}return new T.Uint32BufferAttribute(ix,1)});
 let now=false;const eyes=k=>{if(k!==now){now=k;b.forEach((m,i)=>m.geometry.setIndex(k?IX[i]:null))}};
 return{body:b,head:h,faceM,FT,light,eyes,paint}};
