/* The Flame Prince's clothes, armour and hair, built on the same skeleton as the first hero (centimetres, T-pose), so every move fits him too.
   His cape is in cape.js, his bow in bow.js */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,V} from '../world/palette.js';
import {mat,ramp,wear,kindsOf} from '../world/ink.js';
import {flat} from '../world/kit.js';
import {TOOLS,skin,buf,mkBuf,inkH,bi,BP} from '../world/hero.js';

const {add,into,xf,gridG,out,tubeR,sheet,cord,ribbon,hoop,on,nr2,cr,lin,rig,wT,wA,wL,wF,wH,HR,lock,pol,faceG}=TOOLS,TAU=PI*2;
const RED='#c4272c',RED2='#8e1822',RED3='#6d121c',GOLD='#eeb540',GOLD2='#a86c1c',PALE='#ffe08a',SKN='#b87a4e',BRN='#5f3a24',BRN2='#3d2417',TROU='#37302f',TROU2='#272122',SOLE='#241712',G=10;
const box=(w,h,d,x,y,z,r=[0,0,0])=>xf(new T.BoxGeometry(w,h,d),x,y,z,[1,1,1],r);
/* a feather of metal: along the points P, w wide, th thick, N the way its flat side faces. Pointed at the end, with a rib */
const feather=(P,w,th,N,c,wt,k=G)=>{const cv=new T.CatmullRomCurve3(P.map(p=>V(...p))),n=8,R=[];for(let i=0;i<=n;i++){const t=i/n,o=cv.getPoint(t),d=cv.getTangent(t),s=d.clone().cross(N).normalize(),u=s.clone().cross(d).normalize(),q=max(.02,w*(.55+.45*ss(0,.35,t))*(1-ss(.55,1.04,t)**1.3));R.push([[1,0],[.12,.8],[0,1.25],[-.12,.8],[-1,0],[0,-.8]].map(([a,b])=>o.clone().addScaledVector(s,a*q).addScaledVector(u,b*th*(1-.6*t)).toArray()))}add([[out(gridG(R,1)),c,k]],wt)};
/* a spiral ornament, as points on a surface at(u,v) */
const curl=(at,u,v,r,a0,turns,n=9)=>Array.from({length:n},(_,i)=>{const t=i/(n-1),a=a0+turns*TAU*t,q=r*(1-.72*t);return at(u+cos(a)*q,v+sin(a)*q)});
/* the sun, his sign: a disc with rays. o: middle, z: out of the page */
const sun=(o,r,rays,w,tilt=0)=>{const P=(g,c,k)=>{add([[g.rotateX(tilt).translate(...o),c,k]],w)};P(new T.CylinderGeometry(r,r,1.1,18).rotateX(PI/2),GOLD,G);P(new T.CylinderGeometry(r*.62,r*.62,1.7,14).rotateX(PI/2),PALE,G);P(new T.TorusGeometry(r*.8,r*.09,5,18).translate(0,0,.7),GOLD2,G);
 for(let i=0;i<rays;i++){const a=i/rays*TAU,l=r*(i%2?.42:.7);P(new T.ConeGeometry(r*.17,l,4).translate(0,r+l*.42,0).rotateZ(a),GOLD,G)}};

const body=()=>{
/* ---- tunic ---- */
add([[tubeR('y',[[93,13.2,9.6,-.4],[100,13.2,9.6,-.4],[106,12.5,9,-.7],[114,13.2,9.5,-1],[122,15.4,10.6,-1.7],[130,17.6,11.6,-2.3],[137,18.1,11.5,-3],[142,16,10.1,-3.9],[146,11.4,8,-4.4],[149,6.6,6.2,-4.7]],26,3),RED]],wT);
const o1=y=>mix(.8,1.7,ss(104,124,y)),ys=[105,111,117,123,129,134];
for(const s of[-1,1])for(const a of[.56,1.9,2.7])cord(ys.map(y=>on(s*(a+(a<1?.1*ss(104,132,y):0)),y,o1(y))),.42,GOLD,wT,G,5);
/* the line down the middle, with three clasps */
cord([104.5,110,116,122,127].map(y=>on(0,y,o1(y))),.5,GOLD,wT,G,5);
for(const y of[108.6,114.8,121]){for(const s of[-1,1]){cord([.02,.10,.20,.30].map(a=>on(s*a,y,o1(y)+.7)),.72,GOLD,wT,G,6);add([[xf(new T.SphereGeometry(1.05,8,6),...on(s*.36,y,o1(y)+.5),[1.25,.9,.7]),GOLD,G]],wT)}add([[xf(new T.SphereGeometry(1.15,8,6),...on(0,y,o1(y)+.9)),PALE,G]],wT)}
/* yoke: a darker field over the chest, its collar crossed left over right */
{const ch=(y,a)=>on(a,y,o1(y)+.55),Y=[126.5,129.5,133,137,140.5,143.5],P=Y.map((y,i)=>Array.from({length:19},(_,j)=>{const u=j/9-1;return ch(y+(i?0:5.5*u*u),u*1.02)}));sheet([...P].reverse(),.5,RED2,RED2,wT);
 for(const s of[-1,1])for(const[y,a,r,q,t]of[[136.6,.50,2.3,s>0?-.6:PI+.6,.95],[133.4,.70,1.7,s>0?2:PI-2,-.9]])cord(curl((u,v)=>on(u,v,o1(v)+1.2),s*a,y,1,q,s*t).map((p,i,l)=>{const c=on(s*a,y,o1(y)+1.2),k=r;return[c[0]+(p[0]-c[0])*k/13,c[1]+(p[1]-c[1])*k,c[2]+(p[2]-c[2])*k/13+.2]}),.42,GOLD,wT,G,5);
 for(const s of[1,-1]){const L=[[.62,147],[.46,143],[.30,138],[.13,132.5],[-.06,128]].map(([a,y])=>on(s*a,min(y,146),o1(y)+(s>0?1.9:1.3))),N=L.map((_,i)=>nr2(s*.2));ribbon(L,N,2.1,.8,s>0?RED:RED3,wT);cord(L.map((p,i)=>{const q=on(s*([.62,.46,.30,.13,-.06][i]+.15),min([146,141.4,136,130.4,126.4][i],146),o1(130)+(s>0?2.3:1.8));return q}),.5,GOLD,wT,G,5)}
 /* the gold band from shoulder to shoulder that holds the cape */
 const n=17,B=Array.from({length:n},(_,i)=>{const u=i/(n-1)*2-1,a=u*.98,y=127.6+10.4*u*u;return[on(a,y,o1(y)+1.3),nr2(a)]});ribbon(B.map(b=>b[0]),B.map(b=>b[1]),1.55,1.1,GOLD,wT);for(const v of[-1.75,1.75])cord(B.map(b=>[b[0][0]*1.03,b[0][1]+v,b[0][2]+.7]),.42,GOLD2,wT,G,5)}
/* ---- belt with the sun ---- */
hoop(97,104.6,2.1,GOLD);hoop(103.8,105.2,2.8,GOLD2);hoop(96.4,97.8,2.8,GOLD2);sun([0,100.8,13.4],4.3,16,rig('Hips'));
for(const s of[-1,1]){for(const a of[.72,1.12,1.52])add([[xf(flat(new T.OctahedronGeometry(1,0)),...on(s*a,100.8,3.4),[1.6,2.4,1.6]),PALE,G]],rig('Hips'));cord([.42,.52,.60].map((a,i)=>on(s*a,100.8+[2,0,-2][i],3.5)),.45,GOLD2,rig('Hips'),G,5)}
/* ---- skirt of the tunic: two halves, open in front and behind ---- */
for(const s of[-1,1]){const S=s>0?'LeftUpLeg':'RightUpLeg',nA=15,Y=[99.5,95,90,85,80,75.6],L=Y.length-1,w=(x,y)=>{const k=.86*ss(97,80,y);return[['Hips',1-k],[S,k]]};
 const pt=(i,j)=>{const t=i/L,u=j/(nA-1),a=s*mix(.03+.16*t*t,PI-.05-.08*t,u),wv=sin(u*17+s)*.55*t;return[sin(a)*(mix(14.6,19.6,t**.8)+wv),Y[i]-t*2.4*(1-u)**3+t*1.4*sin(u*PI),cos(a)*(mix(11.4,16.6,t**.8)+wv)-.5]},P=Y.map((_,i)=>Array.from({length:nA},(_,j)=>pt(i,j)));
 sheet(s>0?[...P].reverse():P,.8,RED,RED3,w);cord(P[L],.72,GOLD,w,G,6);cord(P.map(r=>r[0]),.62,GOLD,w,G,5);cord(P.map(r=>r[nA-1]),.55,GOLD,w,G,5);
 const off=(p,k=.5)=>{const l=hypot(p[0],p[2]);return[p[0]*(1+k/l),p[1],p[2]*(1+k/l)]},at=(i,j)=>{i=max(0,min(L,i));j=max(0,min(nA-1,j));const a=i|0,b=j|0,A=min(L,a+1),B=min(nA-1,b+1),u=i-a,v=j-b;return off([0,1,2].map(k=>mix(mix(P[a][b][k],P[a][B][k],v),mix(P[A][b][k],P[A][B][k],v),u)))};
 cord(Array.from({length:nA},(_,j)=>at(L-.62,j)),.26,GOLD,w,G,4);cord(P.map((_,i)=>at(i,5.4)),.36,GOLD,w,G,4);
 /* embroidery, few lines and bold, so that it does not flicker from afar */
 cord([[2.0,.6],[2.5,1.5],[3.3,2.2],[3.9,1.7],[3.7,.9],[3.2,1.2]].map(q=>at(...q)),.42,GOLD,w,G,5);cord([[4.1,.8],[3.8,2.6],[3.0,3.6],[2.6,3.0],[3.1,2.6]].map(q=>at(...q)),.4,GOLD,w,G,5);cord([[4.0,3.0],[3.5,4.4],[2.9,4.6]].map(q=>at(...q)),.36,GOLD,w,G,5);cord([[4.1,7],[3.4,8.2],[3.4,9.6],[4,9.2]].map(q=>at(...q)),.36,GOLD,w,G,5)}
/* ---- arms ---- */
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wA(S),X=R=>R.map(r=>[r[0]*s,...r.slice(1)]),AR=(R,c,w=W,N=16,k=0)=>add([[tubeR('x',X(R),N,3),c,k]],w),fore=rig(S+'ForeArm');
 AR([[26,5.8,5.9],[30,6.5,6.6],[34,6.5,6.7],[38,5.9,6.1],[42,5.5,5.7],[46,5.7,5.8],[50,5.4,5.4],[58,4.6,4.6],[66,3.7,3.9],[70,3.4,4]],SKN);
 AR([[8,8.6,8,141.5,-5.5],[13,8.9,8.4,142.6,-6.3],[18,8.4,8.2],[26,7.8,7.9],[31,7.9,8],[32.4,7.4,7.5]],RED);AR([[30.6,7.8,7.9],[31,8.5,8.6],[32.8,8.5,8.6],[33.2,7.4,7.5]],GOLD,W,16,G);
 /* bracer: brown leather, and a plate of gold with a pointed edge at the elbow */
 AR([[46.4,5.6,5.7],[47.2,6.4,6.5],[55,5.8,5.9],[64,4.7,4.8],[67.4,4.6,4.8],[68.2,4,4.3]],BRN);for(const x of[50,58,65.4])AR([[x-1.1,5.6-(x-50)*.07,5.7-(x-50)*.07],[x-.9,6.9-(x-50)*.075,7-(x-50)*.075],[x+.9,6.9-(x-50)*.075,7-(x-50)*.075],[x+1.1,5.6-(x-50)*.07,5.7-(x-50)*.07]],BRN2);
 {const xs=[43.2,46,50,55,60,64.6,67.6],r=[8.1,7.9,7.4,6.7,6.1,5.9,6.3],top=(x,a,q)=>[x*s,144.1+cos(a)*q,-7.1+sin(a)*q],P=xs.map((x,i)=>Array.from({length:13},(_,j)=>{const u=j/6-1;return top(x+(i===0?5.2*abs(u)**1.3:i===1?2.4*abs(u):i===6?-2.2*u*u:0),u*1.55,r[i])}));sheet(s>0?[...P].reverse():P,.8,GOLD,GOLD2,W,G);
  cord(P[0],.6,PALE,W,G,5);cord(P[6],.62,PALE,W,G,5);for(const j of[0,12])cord(P.map(q=>q[j]),.5,GOLD2,W,G,5);cord([[45,0],[51,0],[58,0],[65,0]].map(([x,a])=>top(x,a,mix(8.6,6.3,(x-45)/20))),.55,PALE,W,G,5);
  for(const q of[-1,1])cord([[49,.12],[52,.55],[56,.72],[59.6,.45],[58,.2],[56,.34]].map(([x,a])=>top(x,q*a,mix(8.2,6.35,(x-48)/16))),.42,GOLD2,W,G,5)}
 /* bare hands */
 AR([[68.4,3.5,4.1],[71,3.2,4.4],[75,2.9,5.2,144,-7.3],[80,2.5,5.1,143.8,-7.4],[82,2,4.6,143.7,-7.5]],SKN);
 for(const[f,r]of[['Thumb',1.4],['Index',1.12],['Middle',1.17],['Ring',1.12],['Pinky',.98]])for(let k=1;k<4;k++){const a=BP[bi(S+'Hand'+f+k)],b=BP[bi(S+'Hand'+f+(k+1))],m=a.clone().add(b).multiplyScalar(.5),l=a.distanceTo(b),R=r*(1-(k-1)*.1)*(f==='Thumb'&&k===1?1.35:1);add([[new T.CapsuleGeometry(R,l*.95,4,8).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())).translate(m.x,m.y,m.z),SKN]],rig(S+'Hand'+f+k))}
 /* shoulder: a rounded plate and three that hang below it */
 const cap=(xs,rs,am,w,yo,rim,c=GOLD)=>{const P=xs.map((x,i)=>Array.from({length:15},(_,j)=>{const u=j/7-1,a=u*am;return[x*s+(i===xs.length-1?s*1.9*(1-u*u):0),143.4+yo+cos(a)*rs[i],-7+sin(a)*rs[i]*1.04]}));sheet(s>0?[...P].reverse():P,.9,c,GOLD2,w,G);cord(P[xs.length-1],rim,PALE,w,G,5);for(const j of[0,14])cord(P.map(r=>r[j]),rim*.8,GOLD2,w,G,5);return P};
 const w1=rig([S+'Shoulder',.5],[S+'Arm',.5]),w2=rig(S+'Arm'),wg=rig([S+'Shoulder',.8],['Spine2',.2]);
 cap([28.6,31,34],[10.4,10.2,9.4],1.22,w2,0,.6);cap([24.6,27.5,30.6],[11.6,11.4,10.4],1.32,w2,.1,.6);cap([20,23.4,27],[12.6,12.4,11.4],1.42,w2,.2,.62);cap([9.5,12.5,16.5,20,22.6],[5.6,10.4,13,13.3,12.6],1.5,w1,.6,.7);
 /* the golden wing over it. It sweeps outwards and back, away from his face, and moves with the shoulder and not with the arm, so it never cuts into it when he aims */
 const N=V(s*.42,.30,.86).normalize(),R0=(u)=>[s*mix(12.6,20.5,u),mix(144.5,153.6,sin(u*1.5)),mix(6.6,-6,u)];
 for(let i=0;i<7;i++){const u=i/6,a=mix(1.12,.12,u),L=mix(24,18.5,abs(u-.25)/.75),r=R0(mix(.95,.18,u)),d=[s*cos(a),sin(a)];const p=t=>[r[0]+d[0]*L*t+s*1.0*t,r[1]+d[1]*L*t+4.6*t*t-1.6*t,r[2]-L*(.34+.10*(1-u))*t-(1-u)*1.5*t+i*.42];feather([p(0),p(.35),p(.7),p(1)],2.15,.75,N,i%2?GOLD:'#f6c65a',wg)}
 for(let i=0;i<6;i++){const u=i/5,a=mix(1.0,.05,u),L=13.5,r=R0(mix(.8,.1,u)),d=[s*cos(a),sin(a)],p=t=>[r[0]+d[0]*L*t,r[1]+d[1]*L*t+2.2*t*t,r[2]-L*.30*t+1.6+i*.35];feather([p(0),p(.4),p(.75),p(1)],1.9,.7,N,PALE,wg)}
 {const o=[s*13.6,139.6,7.8],q=(g,c)=>add([[g.rotateX(PI/2).rotateY(s*.34).translate(...o),c,G]],rig('Spine2'));q(new T.CylinderGeometry(3.7,3.9,1.8,18),GOLD);q(new T.CylinderGeometry(2.5,2.5,2.7,16),PALE);q(new T.TorusGeometry(3.1,.38,5,18).rotateX(PI/2).translate(0,1,0),GOLD2)}}
/* ---- legs: dark trousers that bulge over the greaves ---- */
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wL(S),X=8.2*s,LR=(R,c,w=W,N=18,k=0)=>add([[tubeR('y',R.map(r=>[r[0],r[1],r[2],r[3]||0,r[4]??X]),N,3),c,k]],w);
 LR([[40,6,7,-.8],[43.4,6.9,8,-.4],[46.5,8.5,9.9,.1],[50,9,10.4,.5],[54,8.4,9.6,.5],[60,8.2,9.1,0],[70,8.9,9.9,-.4],[84,10.3,11.1,-.6],[93,10,10.8,-.6,X*.93],[100,8.8,9.6,-.5,X*.8]],TROU);
 for(const[y,t]of[[50.5,.2],[54.4,-.5],[58,.6]])cord([-.9,-.35,.2,.7].map(a=>[X+sin(a+t)*(9.6-(y-50)*.08),y+a*1.7,cos(a+t)*(10.2-(y-50)*.08)+.3]),.34,TROU2,W,0,4,.12);
 cord([62,72,84,93].map(y=>[X+s*(9.2+(y-62)*.03),y,-.4]),.3,TROU2,W,0,4);
 /* greaves of gold, with a notch in front at the knee */
 const gw=rig(S+'Leg'),R=[[9.5,5.6,7.2,-3.2],[13,5.4,6.9,-3],[19,5.9,7.3,-2.5],[27,6.8,8.3,-1.8],[35,7.4,8.9,-1.1],[41,7.8,9.2,-.6],[46.6,8.5,10.2,-.2]],nt=(i,a)=>i===6?-5.4*max(0,1-abs(a)/.62)+1.2*ss(.5,1,abs(a)):i===5?-2.2*max(0,1-abs(a)/.55):i===0?1.8*max(0,cos(a))**4:0,P=R.map((r,i)=>Array.from({length:25},(_,j)=>{const a=(j/24-.5)*TAU;return[X+sin(a)*r[1],r[0]+nt(i,a),r[3]+cos(a)*(r[2]+(abs(a)<.01?.8:0))]}));
 sheet([...P].reverse(),.9,GOLD,GOLD2,gw,G);cord(P[6],.75,PALE,gw,G,6);cord(P[0],.6,GOLD2,gw,G,5);cord(P.slice(0,6).map(r=>[r[12][0],r[12][1],r[12][2]+.35]),.6,PALE,gw,G,5);
 for(const y of[33.5,28])cord([-.62,-.3,0,.3,.62].map(a=>[X+sin(a)*(7.6-(35-y)*.08),y+abs(a)*7.5,-1.3+cos(a)*(9.1-(35-y)*.09)+.3]),.45,GOLD2,gw,G,5);for(const q of[1,-1])cord([13,20,28,36,42].map((y,i)=>[X+q*[5.5,6.2,7.1,7.7,8.1][i],y,-1.4+[-.4,0,0,0,0][i]]),.5,GOLD2,gw,G,5);
 /* shoes with a cap and a clasp of gold */
 LR([[5.5,4.8,5.8,-3.2],[9,5.5,6.5,-3.2],[13,5.5,6.5,-3]],BRN,rig(S+'Foot'));
 const F=(R,c,w=wF(S))=>add([[tubeR('z',R.map(r=>[...r,X]),14,3),c]],w);F([[-10.4,3.3,3,4],[-8.5,4.5,4.6,5],[-3,5,6.2,6.6],[2,5.1,5.6,6.2],[7,5.4,4.4,4.9],[12,5.3,3.5,3.9],[16,4.2,2.7,3.1],[18.4,2,1.4,2.2]],BRN);F([[-11,3.8,1,1],[-8,5,1.2,1.1],[0,4.9,1.2,1.1],[8,5.9,1.2,1.1],[14,5.4,1.2,1.1],[19,2.4,1,1]],SOLE);
 const arch=(z0,z1,rx,ry,y,c,w)=>{const Q=[0,.5,1].map(t=>Array.from({length:9},(_,j)=>{const a=mix(-1.45,1.45,j/8),z=mix(z0,z1,t),k=1-.17*t;return[X+sin(a)*rx*k,y+cos(a)*ry*k-1.6*t,z]}));sheet(Q,.7,c,GOLD2,w,G);cord(Q[0],.45,PALE,w,G,5);cord(Q[2],.45,GOLD2,w,G,5)};arch(-1.4,3.4,6,6.8,6.4,GOLD,rig(S+'Foot'));arch(10.4,17,6.1,4.6,3.6,GOLD,rig(S+'ToeBase'))}
};
/* ---- the lines on his arms. They have a paint of their own, because they light up when he calls the fire ---- */
const marks=()=>{for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wA(S),R=x=>x<34?6.75:x<38?6.75-(x-34)*.16:x<42?6.1-(x-38)*.1:x<47?5.75:5.6,at=(x,a)=>{const r=R(x)+.1;return[x*s,144.1+cos(a)*r,-7.1+sin(a)*r]};
 for(const o of[-1.25,.35,1.9]){cord([[33.4,0],[35.4,.34],[38,.30],[40.2,-.06],[42.6,-.10],[45,.26]].map(([x,a])=>at(x,a+o)),.42,'#fff',W,0,5,.2);cord([[36,.36],[37.4,.80],[39.6,.95],[41,.70],[39.8,.52]].map(([x,a])=>at(x,a+o)),.36,'#fff',W,0,5,.14);cord([[40.6,-.08],[42.2,-.48],[44.4,-.52],[45,-.26]].map(([x,a])=>at(x,a+o)),.34,'#fff',W,0,5,.14)}
 /* over the back of the hand */const hw=rig(S+'Hand');cord([[69,147.5,-7],[73,147.1,-6],[76.6,146.7,-8],[80,146.3,-7.2]].map(([x,y,z])=>[x*s,y,z]),.36,'#fff',hw,0,5,.16);cord([[73,147.1,-6],[76,146.6,-4.2],[78.6,146,-4.6]].map(([x,y,z])=>[x*s,y,z]),.32,'#fff',hw,0,5,.12)}};

const HAIR=['#1b1719','#262024','#121012','#3b3036'];
const head=()=>{
const wN=(x,y)=>lin(y,[['Neck',153],['Head',160]]),wK=(x,y)=>lin(y,[['Spine2',150],['Neck',158]]);
add([[tubeR('y',[[146,5.8,6,-4.4],[153,5.2,5.6,-3.6],[161,5.5,6.2,-2.4]],14,3),SKN]],wN);
/* ---- standing collar, open in front ---- */
{const P=[[144.5,9.6,8.6],[148,9,8.4],[152,8.6,8.6],[155.6,9.2,9.3]].map(([y,a,b],i)=>Array.from({length:23},(_,j)=>{const q=mix(.34+.05*i,TAU-.34-.05*i,j/22),u=j/22,e=1-ss(0,.2,min(u,1-u));return[sin(q)*a,y-e*i*.9,cos(q)*b-4.2]}));sheet(P,.8,RED,RED3,wK);cord(P[3],.55,GOLD,wK,G,5);for(const j of[0,22])cord(P.map(r=>r[j]),.5,GOLD,wK,G,5)}
for(const s of[-1,1])add([[xf(new T.SphereGeometry(1,10,8),s*9,168.6,-1.6,[1.2,2.9,1.9],[0,s*.3,0]),SKN]],wH);{const g=new T.ConeGeometry(1.05,3.4,5);xf(g,0,166.7,9.6,[.78,1,1.05],[.30,0,0]);add([[g,SKN]],wH)}
/* ---- hair: black, tousled, down to the nape. Parted a little to his left, and off the forehead, where the crown sits ---- */
add([[xf(new T.SphereGeometry(1,20,12,0,TAU,0,1.8),0,173.4,-2.8,[9.9,12.7,11.1],[-.46,0,0]),HAIR[2]]],wH);
const LK=(r,m,t,w,k=0,th)=>lock(pol(...r),pol(...m),pol(...t),w,HAIR[k],th);
for(const L of[
 /* off the forehead, up and over to both sides */
 [[6,60],[-14,50,1.27],[-52,20,1.30],3.3,0],[[2,66],[-24,50,1.28],[-66,2,1.30],3.4,1],[[-4,70],[-36,48,1.26],[-78,-14,1.30],3.6,0],[[10,62],[30,50,1.25],[62,16,1.32],3.3,1],[[14,66],[42,48,1.25],[74,-4,1.30],3.5,0],[[4,58],[-6,46,1.24],[-30,24,1.24],2.2,3],[[9,58],[18,46,1.24],[40,22,1.25],2.2,3],
 /* one loose strand over the brow */[[2,60],[-10,38,1.26],[-19,2,1.22],1.5,1],[[12,60],[27,36,1.25],[43,-6,1.23],1.7,0],
 /* down the temples, before and behind the ears */
 [[-56,52],[-76,14,1.17],[-72,-38,1.18],2.9,1],[[-72,46],[-92,4,1.19],[-98,-46,1.62],3.4,0],[[56,52],[76,14,1.17],[72,-38,1.18],2.9,0],[[72,46],[92,4,1.19],[98,-44,1.60],3.4,1],[[-84,44],[-108,0,1.2],[-124,-36,1.62],3.7,0],[[84,44],[108,0,1.2],[124,-38,1.64],3.7,3],
 /* crown of the head */
 [[-30,80],[-50,60,1.18],[-84,24,1.50],4.2,1],[[30,80],[52,60,1.18],[88,26,1.52],4.3,0],[[-8,84],[-24,68,1.22],[-58,48,1.50],3.6,3],[[12,82],[22,68,1.22],[62,50,1.52],3.6,1],[[80,78],[94,48,1.15],[110,14,1.40],4.5,3],[[-80,78],[-96,48,1.15],[-112,14,1.40],4.5,0],[[130,80],[138,52,1.15],[146,12,1.55],4.7,1],[[-130,80],[-138,52,1.15],[-146,14,1.56],4.7,0],[[180,82],[178,56,1.15],[172,18,1.56],4.8,0],[[60,84],[70,66,1.17],[100,42,1.52],3.7,0],[[-60,84],[-70,66,1.17],[-104,44,1.50],3.7,1],[[150,84],[154,70,1.18],[162,42,1.52],3.9,3],[[-150,84],[-156,70,1.18],[-164,50,1.40],3.8,0],[[0,88],[6,80,1.19],[-14,70,1.36],2.8,1]])LK(...L);
/* the back of it in rows, the lowest reaches the collar and turns up at the ends. The numbers are fixed, so nothing else in the world changes */
let q=7;const rd=(a,b)=>{q=q*16807%2147483647;return mix(a,b,q/2147483647)};
for(const[el,te,r,st,o,w]of[[54,4,1.40,25,0,4.2],[30,-20,1.36,23,11,4.1],[6,-44,1.34,21,3,3.8],[-14,-62,1.52,19,12,3.4],[-24,-68,1.78,24,5,3]])for(let a=106+o*.5;a<=254;a+=st)LK([a,el],[a+rd(-3,3),(el+te)/2+8,1.2],[a+(a-180)*.10+rd(-6,6),te+rd(-5,7),r+rd(-.03,.12)],w,rd(0,3.6)|0);
/* ---- the crown: two thin branches of gold round the head, with thorns, and the sun on his brow ---- */
{const at=(a,k,d=0)=>{const c=cos(a),e=1-ss(.2,1.1,abs(a));return[sin(a)*(11.5+d-1.0*e),176.2+1.1*k-1.6*(1-c)*.5+(1-ss(0,.5,abs(a)))*.4,-1.6+c*(c>0?mix(12.3,11.35,e)+d:13.1+d)]},n=30;
 for(const s of[1,-1])cord(Array.from({length:n},(_,i)=>{const a=(i/(n-1)*2-1)*2.75;return at(a,s*sin(a*4.2),.12*s)}),.5,s>0?GOLD:PALE,wH,G,5);
 for(const s of[1,-1])for(const[a,l,u]of[[.34,3.1,.75],[.62,2.5,-.5],[.92,3.4,.7],[1.3,2.6,-.5],[1.66,3.5,.6],[2.1,2.8,-.4],[2.45,3.2,.6]]){const p=V(...at(s*a,0)),t=V(...at(s*(a+.12),0)).sub(p).normalize(),d=t.multiplyScalar(.8).add(V(0,u,0)).add(V(sin(s*a)*.25,0,cos(s*a)*.25)).normalize();add([[new T.ConeGeometry(.42,l,5).translate(0,l*.42,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d)).translate(p.x,p.y,p.z),GOLD,G]],wH)}
 sun([0,176.7,10.5],1.5,8,wH,-.14)}
};
/* ---- his face: strong brows, amber eyes, a straight nose. shut: 1 with closed lids, 2 only what glows, on black ---- */
const face=shut=>{const c=document.createElement('canvas');c.width=640;c.height=960;const x=c.getContext('2d'),X=v=>320+v*32,Y=v=>(187-v)*32,INK='#150c0c';x.fillStyle=shut===2?'#000':SKN;x.fillRect(0,0,640,960);x.lineCap=x.lineJoin='round';
 const P=(p,f,s,w)=>{x.beginPath();p.forEach((q,i)=>i?q.length===4?x.quadraticCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3])):x.lineTo(X(q[0]),Y(q[1])):x.moveTo(X(q[0]),Y(q[1])));if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke()}};
 const iris=(s,a)=>{for(const[r,col]of a){x.fillStyle=col;x.beginPath();x.ellipse(X(s*3.7),Y(169.05),r,r*1.18,0,0,7);x.fill()}},lid=s=>P([[s*1.7,168.45],[s*2.5,169.85,s*4.2,170.1],[s*5.6,170.15,s*6.3,169.75],[s*5.6,168.35,s*3.9,167.95],[s*2.5,167.9,s*1.7,168.45]],shut===2?0:'#fff6ea');
 if(shut===2)for(const s of[-1,1]){x.save();lid(s);x.clip();iris(s,[[38,'#c8620a'],[29,'#ffc23c']]);x.restore()}
 else{const D='#8f5a38';/* the shade under the hair, beside the nose, under the cheekbones and the lip */
 x.globalAlpha=.55;x.fillStyle=D;P([[-10,181],[-10,175.2],[-5,174.2,0,175.4],[5,174.2,10,175.2],[10,181]],D);x.globalAlpha=.5;for(const s of[-1,1]){P([[s*1.0,172.2],[s*1.9,171,s*1.35,169.4],[s*.9,170.6,s*.75,172]],D);P([[s*9.5,167.5],[s*7,165.6,s*4.6,162.6],[s*7,163,s*9.5,162.5]],D)}P([[-1.3,160.9],[0,160.2,1.3,160.9],[0,160.7,-1.3,160.9]],D);x.globalAlpha=1;
 for(const s of[-1,1]){const e=(a,b)=>[s*a,b],E=(a,b,c,d)=>[s*a,b,s*c,d];
  if(shut)P([e(1.9,168.6),E(3.8,167.8,6.1,169.2)],0,INK,13);else{x.save();lid(s);x.clip();iris(s,[[41,'#6a2c06'],[35,'#e0850f'],[25,'#ffc23c'],[13,'#241006']]);x.fillStyle='#00000050';x.fillRect(X(-9),Y(170.2),600,16);x.fillStyle='#fff';x.beginPath();x.arc(X(s*3.7-.4),Y(169.5),7,0,7);x.fill();x.restore();
   P([e(1.55,168.55),E(2.5,170.05,4.2,170.35),E(5.7,170.45,6.9,170.2)],0,INK,16);P([e(2.8,167.6),E(4.1,167.3,5.5,168.2)],0,'#6d3c22',5);P([e(2.6,171),E(4,171.5,5.8,171.1)],0,D,5)}
  P([e(1.1,171.2),E(3.5,172.6,7.5,173.7),E(4.2,174.4,.95,172.6)],INK,INK,9)}
 P([[.45,170.6],[.95,168.4,1.15,166.4]],0,D,6);P([[-1,165],[-.4,164.5,0,164.75],[.5,164.5,1,165]],0,'#6d3c22',7);
 P([[-2.5,162.5],[-.7,163,0,162.7],[.7,163,2.5,162.5],[.9,161.2,0,161.2],[-.9,161.2,-2.5,162.5]],'#9c553c');P([[-2.6,162.2],[-1,162.3,0,162.1],[1,162.3,2.6,162.25]],0,'#4a1f18',8)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};

/* ---- all of it as skinned meshes ---- */
export const dress=()=>{const B=mkBuf(),D=mkBuf(),M=mkBuf(),paint=mat.clone();paint.onBeforeCompile=mat.onBeforeCompile;into(B);body();into(M);marks();into(D);head();
 const gB=buf(B),gD=buf(D);wear(paint,kindsOf(gB,gD));const lineM=new T.MeshBasicMaterial({color:GOLD}),b=[skin(gB,paint),skin(buf(B,1),inkH),skin(buf(M),lineM)],h=[skin(gD,paint),skin(buf(D,1),inkH)],FT=[face(0),face(1)],faceM=new T.MeshToonMaterial({gradientMap:ramp,map:FT[0],emissive:'#ffffff',emissiveMap:face(2),emissiveIntensity:.15}),f=skin(faceG,faceM);h.push(f);
 for(const m of[b[0],h[0],f])m.castShadow=m.receiveShadow=true;f.receiveShadow=false;
 /* k: how much fire runs through him, 0 to 1. The lines on his arms and his eyes light up. n: how dark it is outside */
 const DULL=new T.Color('#d98f2c'),HOT=new T.Color('#fff3b0');const light=(k,n)=>{lineM.color.copy(DULL).lerp(HOT,k).multiplyScalar(mix(.62+.38*k,1,1-n*.6));faceM.emissiveIntensity=faceM.map===FT[1]?0:.12+.85*k};
 /* through his own eyes the wings and plates on his shoulders would fill the picture: leave them out */
 const UP=['LeftShoulder','LeftArm','RightShoulder','RightArm','Spine2'].map(bi),IX=b.map(m=>{const g=m.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=[];for(let i=0;i<p.count;i+=3){let w=0,far=0;for(let j=i;j<i+3;j++){for(let n=0;n<4;n++)if(UP.includes(si.getComponent(j,n)))w+=sw.getComponent(j,n)/3;far+=hypot(p.getY(j)-143.4,p.getZ(j)+7)/3}if(!(w>.5&&(far>8.6||abs(p.getX(i))<14)))ix.push(i,i+1,i+2)}return new T.Uint32BufferAttribute(ix,1)});
 let now=false;const eyes=k=>{if(k!==now){now=k;b.forEach((m,i)=>m.geometry.setIndex(k?IX[i]:null))}};
 return{body:b,head:h,faceM,FT,light,eyes,paint}};
