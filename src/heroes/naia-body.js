/* Naia's body, armour, face and hair, built on the same skeleton as the first hero (centimetres, T-pose), so every move fits her too.
   Pearl plates with gold edges over a suit the colour of deep water, after Ashok's design sheet. Her long hair is in naia-hair.js, her trident in trident.js */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,V} from '../world/palette.js';
import {mat,ramp,wear,kindsOf} from '../world/ink.js';
import {TOOLS,skin,buf,mkBuf,inkH,bi,BP,CH} from '../world/hero.js';
import {hand} from './hand.js';

const {add,into,xf,gridG,out,tubeR,sheet,cord,cr,lin,rig,wT,wA,wL,wF,wH,lock}=TOOLS,TAU=PI*2;
const SEA='#21758c',SEA2='#15536a',PEARL='#d3dae3',PEARL2='#aab9cc',GOLD='#e0ad4a',GOLD2='#8f6420',PALE='#f6d88c',SKN='#dfa27c',NAIL='#f0c0a4',BRN='#6a4630',SOLE='#4a3626',SASH='#4a4aa6',SASH2='#33337c',VEIN='#7f9cc8',GLOW='#58f2ff',G=10,L_=5;
/* ---- her shape: rings of height, half width, half depth, how far forward ---- */
const TORSO=[[90,14.0,10.2,-.8],[95,14.9,10.6,-.9],[100,14.0,9.9,-.8],[105,12.2,8.7,-.7],[110,10.8,7.9,-.8],[114,10.6,7.8,-1.1],[120,11.9,8.5,-1.6],[126,13.6,9.3,-2.2],[132,14.6,9.5,-2.9],[137,14.5,9,-3.5],[142,12.8,8,-4.1],[146,8.8,6.6,-4.6],[149.5,5.4,5.4,-4.8]],TR=cr(TORSO,8);
const ringAt=(R,y)=>{let i=0;while(i<R.length-2&&R[i+1][0]<y)i++;const p=R[i],q=R[i+1],t=max(0,min(1,(y-p[0])/(q[0]-p[0])));return p.map((v,k)=>mix(v,q[k],t))};
/* a place on her body: a round her (0 in front, to her left), y high, o in front of the cloth */
const on=(a,y,o=0)=>{const r=ringAt(TR,y);return[sin(a)*(r[1]+o),y,r[3]+cos(a)*(r[2]+o)]};
const body0=(a,y)=>{const c=max(0,cos(a)),x=sin(a)*14;return c*3.9*(Math.exp(-(((x-6.1)/4.5)**2)-((y-129.2)/(y>129.2?6.4:4.6))**2)+Math.exp(-(((x+6.1)/4.5)**2)-((y-129.2)/(y>129.2?6.4:4.6))**2))};
const chest=(a,y,o=0)=>on(a,y,o+body0(a,y));
const fine=(g,c,w,k)=>{const f=g.toNonIndexed();f.computeVertexNormals();add([[f,c,k]],w)};
/* a stone that glows, cut to a point above and below, in gold. n: the way it faces */
const gem=(o,n,rx,ry,w,rim=1.5)=>{const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),V(...n).normalize()),P=(k,d,c,kind,z)=>{const g=new T.OctahedronGeometry(1,0).toNonIndexed().scale(rx*k,ry*k,d).translate(0,0,z).applyQuaternion(q).translate(...o);g.computeVertexNormals();add([[g,c,kind]],w)};if(rim){P(rim,1.1,GOLD,G,0);P(rim*.8,1.25,GOLD2,G,.05)}P(1,1.2,GLOW,L_,.5)};
/* a smooth plate. at(u,v) is a place on it, u and v from 0 to 1, v downwards. rims: which edges have a gold border */
const plate=(at,nu,nv,w,{c=PEARL,c2=PEARL2,th=.6,rim=.5,rims='tblr',k=0}={})=>{const P=Array.from({length:nv},(_,i)=>Array.from({length:nu},(_,j)=>at(j/(nu-1),i/(nv-1))));sheet(P,th,c,c2,w,k);const r=p=>cord(p,rim,GOLD,w,G,6);if(rims.includes('t'))r(P[0]);if(rims.includes('b'))r(P[nv-1]);if(rims.includes('l'))r(P.map(q=>q[0]));if(rims.includes('r'))r(P.map(q=>q[nu-1]));return P};
/* fish scales on a plate: each one a small shield that lies over the one below it. nx, ny: how many. ok(u,v): whether there is one */
const scales=(at,nx,ny,w,col,{lift=.5,ok=null,from=0,under='#76859e'}={})=>{const e=.02,c=V(0,0,0),a=V(0,0,0),b=V(0,0,0),n=V(0,0,0),mid=V(...at(.5,.5)),axis=V(0,mid.y,-2),N=6,p=[];
 for(let i=ny-1;i>=0;i--)for(let j=0;j<nx+(i%2);j++){const u=(j+(i%2?0:.5))/nx,v=(i+.1)/ny;if(ok&&!ok(u,v+.5/ny))continue;const hw=.53/nx,hh=1.42/ny,P=[],Q=[],sh=(x,y,l,o)=>{const U=max(0,min(1,u+x)),Vv=min(1,v+y);c.set(...at(U,Vv));a.set(...at(min(1,U+e),Vv)).sub(b.set(...at(max(0,U-e),Vv)));b.set(...at(U,min(1,Vv+e))).sub(n.set(...at(U,max(0,Vv-e))));n.crossVectors(a,b).normalize();if(n.dot(a.copy(c).sub(from||axis))<0)n.negate();return o.push(c.addScaledVector(n,l).toArray())};
  sh(0,0,.06,P);Q.push(P[0]);for(let m=0;m<=N;m++){const q=m/N*PI,x=-cos(q)*hw,y=m===0||m===N?hh*.25:hh*(.35+.65*sin(q)**.8);sh(x,y,lift*(.35+.65*sin(q)),P);sh(x*1.02,y+hh*.17*sin(q),lift*(.3+.55*sin(q))-.07,Q)}
  const t=[],r=[],f=(x,y,z)=>t.push(...x,...y,...z),fr=(x,y,z)=>r.push(...x,...y,...z);/* below each lies a dark one that shows at its edge *//* which way round, so that it is seen from outside */a.set(...P[1]).sub(b.set(...P[0]));c.set(...P[N]).sub(b);a.cross(c);n.copy(b).sub(from||axis);const fl=a.dot(n)<0;for(let m=1;m<=N;m++){fl?f(P[0],P[m+1],P[m]):f(P[0],P[m],P[m+1]);fl?fr(Q[0],Q[m+1],Q[m]):fr(Q[0],Q[m],Q[m+1])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t,3));g.computeVertexNormals();p.push([g,col(u,v),0]);const d=new T.BufferGeometry();d.setAttribute('position',new T.Float32BufferAttribute(r,3));d.computeVertexNormals();p.push([d,under,0])}
 add(p,w)};
const pearl=(u,v)=>['#d3dae3','#c6d0dc','#dcdcd8','#c4d6da'][(u*37+v*53|0)%4];

const body=()=>{const hips=rig('Hips');
/* ---- the suit ---- */
add([[tubeR('y',TORSO,30,3),SEA]],wT);for(const s of[-1,1])for(const a of[1.15,1.75])cord([104,109,114,119].map(y=>on(s*(a-(y-104)*.006),y,.1)),.2,SEA2,wT,0,4);
/* her throat and the top of her chest, where the armour is open */
{const P=[127,130,133,136,139,142,145,148].map(y=>Array.from({length:17},(_,j)=>{const u=j/8-1;return chest(u*mix(.34,1.05,ss(126,138,y)),y,.35-.1*abs(u))}));sheet(P,.3,SKN,SKN,wT)}
/* ---- the pearl plate over her chest and back ---- */
{const n=49,top=a=>{const u=abs(a);return u<1.05?mix(127.2,135.6,ss(0,1,u/1.05)**.9):u<1.7?mix(135.6,138,ss(1.05,1.7,u)):mix(138,142.4,ss(1.7,2.6,u))},bot=a=>{const u=abs(a);return u<.55?mix(115.2,119.6,(u/.55)**.9):mix(119.6,118.2,ss(.55,2.2,u))},A=j=>{const u=j/(n-1)*2-1;return Math.sign(u)*abs(u)**1.25*PI},P=Array.from({length:12},(_,i)=>Array.from({length:n},(_,j)=>{const a=A(j),y=mix(top(a),bot(a),i/11);return chest(a,y,1.25)}));
 sheet(P,.8,PEARL,PEARL2,wT);cord(P[11],.62,GOLD,wT,G,6);cord(P[0],.55,GOLD,wT,G,6);
 /* broad gold that runs down between, and the stone at its point */
 {const q=(y)=>mix(3.6,1.5,ss(133,126,y))*(y<121?max(.12,(y-114.6)/6.4)**.7:1)+.9*ss(122.5,119,y)*ss(114.6,118,y),Y=[127.4,125.6,123.4,121.4,119.6,117.8,116.2,114.8],R=Y.map(y=>[-1,-.5,0,.5,1].map(u=>{const x=u*q(y),p=chest(x/14,y,1.9);p[2]+=.7*(1-abs(u));return p}));sheet(R,.5,GOLD,GOLD2,wT,G)}
 for(const s of[-1,1]){/* its two arms along the neckline */const E=[[.02,126.9],[.3,129.0],[.6,131.6],[.86,134.0],[1.05,135.7]],I=[[.03,123.6],[.34,126.8],[.62,129.9],[.88,132.8],[1.1,135]];const rows=[E,I].map(l=>l.map(([a,y])=>chest(s*a,y,1.7)));sheet(rows,.5,GOLD,GOLD2,wT,G);
  /* fine lines that follow the plate, like the growth of a shell */for(const l of[[[.34,124],[.5,121.6],[.8,121.2],[1.05,123.2]],[[.5,129.4],[.72,128.2],[.95,128.6],[1.16,131]],[[1.35,136],[1.42,129],[1.3,121.5]],[[2.0,138],[2.2,130],[2.6,122]]])cord(l.map(([a,y])=>chest(s*a,y,1.34)),.15,VEIN,wT,0,4)}
 {const p=chest(0,119.4,3.1);gem(p,[0,-.05,1],1.05,2.1,wT,1.45)}
 cord([[0,141],[0,134],[0,126],[0,119]].map(([a,y])=>on(PI,y,1.5)),.3,GOLD,wT,G,5);cord([[-.5,140],[-.2,133],[0,128]].map(([a,y])=>on(PI+a,y,1.4)),.18,VEIN,wT,0,4);cord([[.5,140],[.2,133],[0,128]].map(([a,y])=>on(PI+a,y,1.4)),.18,VEIN,wT,0,4)}
/* ---- pearl down the middle of her waist, with waves drawn on it ---- */
{const W=y=>mix(.50,.82,ss(103,119,y)),at=(u,v)=>{const y=mix(119.5,102,v);return on((u*2-1)*W(y),y,.55+.35*sin(u*PI))};plate(at,13,9,wT,{th:.4,rims:'lr',rim:.42});for(const v of[.16,.38,.60,.82])cord([.06,.28,.5,.72,.94].map((u,i)=>{const p=at(u,v+[-.10,.0,.10,.0,-.10][i]);p[2]+=.2;return p}),.17,'#5c86c4',wT,0,4);cord([.2,.5,.95].map(v=>{const p=at(.5,v);p[2]+=.16;return p}),.14,VEIN,wT,0,4)}
/* ---- belt: gold in front, two pearl wings at the sides that meet behind ---- */
{const B=(a,v)=>{const u=abs(a)/PI,lo=mix(95.6,98.6,ss(.1,.5,u)),hi=mix(100.4,104.6,ss(.08,.45,u));return on(a,mix(hi,lo,v)-.8*ss(.8,1,u)*(v>.5?2.5:0),1.5)};
 const at=(u,v)=>B((u*2-1)*PI,v);plate((u,v)=>at(u,v),45,4,hips,{th:.8,c:PEARL,rims:'tb',rim:.55});
 {const g=(u,v)=>{const a=(u*2-1)*.62,p=B(a,mix(-.05,1.05,v));p[2]+=.55;return p};plate(g,11,3,hips,{c:GOLD,c2:GOLD2,k:G,rims:'tb',rim:.4})}
 for(const s of[-1,1]){const p=B(s*.92,.5);{const P=[[.60,-.35],[.78,-.5],[1.02,-.32],[1.3,.1],[1.02,1.2],[.78,1.35],[.6,1.15]].map(([a,v])=>{const q=B(s*a,v);const l=hypot(q[0],q[2]);return[q[0]*(1+.9/l),q[1],q[2]*(1+.9/l)]});cord([...P,P[0]],.42,GOLD,hips,G,6)}gem([p[0]*1.06,p[1],p[2]*1.07+.3],[s*.75,0,.66],1.5,1.05,hips,0);gem([...B(s*1.55,.5)].map((v,i)=>i===1?v:v*1.05),[s,0,0],1.0,.8,hips,1.4)}
 gem([0,97.6,11.6],[0,.03,1],1.7,2.9,hips,1.8)}
/* ---- skirt: scaled panels in front and behind that hang from the belt and swing ---- */
const wP=(i,j)=>(x,y)=>{const v=ss(72,88,y),h=ss(94,98,y),o=[];for(const c of[i,j])o.push([CH[c].ids[0],.5*v*(1-h)],[CH[c].ids[1],.5*(1-v)*(1-h)]);o.push(['Hips',h]);return o.sort((p,q)=>q[1]-p[1]).slice(0,4)};
for(const f of[1,-1]){const w=f>0?wP(0,2):wP(1,3),hw=v=>mix(5.2,6.6,v),pt=(u,v)=>{const x=(u*2-1)*hw(v),low=mix(76.5,69,1-abs(u*2-1)),y=mix(97.5,low,v);return[x,y,f>0?mix(10.6,15.2,v)-x*x*.035:-mix(12.2,17.2,v)+x*x*.035]};
 const P=plate((u,v)=>pt(f>0?u:1-u,v),11,9,w,{c:SEA2,c2:SEA2,th:.5,rim:.62,rims:'lr'});cord(P[8],.66,GOLD,w,G,6);const C=['#2f8fa6','#2a7f9e','#3aa39c','#2b6f9e','#45b39a','#2a6896'];scales((u,v)=>pt(.05+.9*u,v*.97),4,7,w,(u,v)=>C[(u*23+v*41|0)%6],{lift:.6,under:'#0c2c40',from:V(0,86,f>0?-40:40)})}
/* ---- plates over her hips, two on each side, with scales ---- */
for(const s of[-1,1]){const S=s>0?'LeftUpLeg':'RightUpLeg',w=(x,y)=>{const k=.95*ss(98,88,y);return[['Hips',1-k],[S,k]]};
 for(const[y0,y1,a0,a1,o0,o1,nx,ny]of[[92,72.5,.72,2.62,1.3,4.6,7,7],[99,82,.60,2.72,1.1,4.2,7,6]]){const at=(u,v)=>{const a=s*mix(a0+.16*v,a1-.14*v,u),low=y1+5.2*(1-sin(min(1,u*1.25)*PI*.5))+1.6*ss(.8,1,u),y=mix(y0,low,v),r=ringAt(TR,max(91,y)),o=mix(o0,o1,v**.8);return[sin(a)*(r[1]+o),y,r[3]+cos(a)*(r[2]+o)]};
  const P=plate(at,15,7,w,{rims:'lr',rim:.5});cord(P[6],.66,GOLD,w,G,6);scales((u,v)=>at(.04+.92*u,v*.96),nx,ny,w,pearl,{lift:.38})}
 /* the violet sash that hangs in folds over them */{const at=(u,v)=>{const a=s*mix(.5,2.95,u),sag=7.4*sin(min(1,u*1.02)*PI)**.8,y=mix(97.5,94.6,v)-sag*mix(.55,1.25,v)+.5*sin(v*9),r=ringAt(TR,max(91,y));const o=2.6+2.9*sin(u*PI)+.55*sin(v*13+u*2);return[sin(a)*(r[1]+o),y,r[3]+cos(a)*(r[2]+o)]};const ws=rig(['Hips',.72],[S,.28]);sheet(Array.from({length:10},(_,i)=>Array.from({length:17},(_,j)=>at(j/16,i/9))),.6,SASH,SASH2,ws);for(const v of[.3,.62])cord([.06,.25,.5,.75,.94].map(u=>{const p=at(u,v),l=hypot(p[0],p[2]);return[p[0]*(1+.35/l),p[1],p[2]*(1+.35/l)]}),.17,SASH2,ws,0,4)}}
/* ---- arms ---- */
const ARMR=[[19,5.7,5.9],[25,5.5,5.8],[30,5.4,5.7],[35,5.05,5.3],[40,4.55,4.75],[44,4.5,4.65],[48.5,4.75,4.8],[55,4.25,4.3],[62,3.35,3.5],[70,2.75,3.3]];
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wA(S),X=R=>R.map(r=>[r[0]*s,...r.slice(1)]),AR=(R,c,w=W,N=16,k=0)=>add([[tubeR('x',X(R),N,3),c,k]],w),top=(x,a,q)=>[x*s,144.1+cos(a)*q,-7.1+sin(a)*q];
 AR(ARMR,SKN);AR([[8,7,7,141.8,-5.6],[13,7.1,7.2,142.8,-6.3],[19,6.6,6.8],[26,6.2,6.5],[31,5.9,6.2],[33,5.4,5.7]],SEA);AR([[31.4,5.7,6],[31.6,6.3,6.6],[33.8,6.1,6.4],[34,5.3,5.6]],BRN);
 /* the shimmer of scales on her skin */if(s<0)for(const[x,a]of[[36.4,.15],[38,.3],[39.6,.42]])cord([-.28,0,.28].map(q=>top(x+abs(q)*2,a+q,5.25-(x-36)*.1)),.2,'#a8ece4',W,0,4,.05);
 if(s>0){/* left, the hand with the trident: a cuff of teal with gold edges */AR([[51,4.5,4.5],[51.4,5.5,5.5],[55,5.0,5.05],[62,4.1,4.2],[66.6,4.0,4.3],[67,3.2,3.6]],SEA);for(const[x,q]of[[51.6,5.55],[66.2,4.1]])AR([[x-.5,q-.9,q-.8],[x-.4,q+.2,q+.3],[x+.5,q+.1,q+.2],[x+.6,q-.9,q-.8]],GOLD,W,16,G);AR([[55.2,4.4,4.5],[55.4,5.2,5.3],[57.4,4.95,5.05],[57.6,4.2,4.3]],BRN);cord([[59,-.8],[60.6,0],[59,.8]].map(([x,a])=>top(x,a,4.75)),.24,GOLD,W,G,5)}
 else{/* right: a long pearl bracer that runs out to a point over the elbow */AR([[48.5,4.6,4.7],[49,5.4,5.5],[56,4.8,4.9],[64,3.9,4],[67.4,3.7,4],[67.8,2.9,3.4]],SEA);for(const x of[51.6,62.6])AR([[x-.8,3.6,3.8],[x-.6,5.7-(x-49)*.11,5.8-(x-49)*.11],[x+.6,5.6-(x-49)*.11,5.7-(x-49)*.11],[x+.8,3.6,3.8]],BRN);
  const R=x=>mix(6.8,4.9,ss(44,66,x)),at=(u,v)=>{const q=u*2-1,x=mix(43.4+5.2*abs(q)**1.1,67.6-1.1*q*q,v);return top(x,q*1.5,R(x))};plate(at,13,8,W,{rim:.48});{const f=(u,v)=>{const q=u*2-1,x=mix(44.4+4.4*abs(q),52.4-3.4*abs(q),v);return top(x,q*.95,R(x)+.3)};plate(f,9,4,W,{c:GOLD,c2:GOLD2,k:G,rims:'b',rim:.3})}gem(top(48.6,0,7.1),[0,1,0],.8,.8,W,1.5);
  for(const q of[-1,1])cord([[51.5,q*1.15],[55,q*.72],[59.5,q*.38],[65.4,q*.3]].map(([x,a])=>top(x,a,R(x)+.28)),.3,GLOW,W,L_,5)
  /* a second plate over the back of her hand */;const b=(u,v)=>{const q=u*2-1,x=mix(67.2,72.6-1.6*abs(q),v);return[x*s,144.1+cos(q*1.1)*3.9-.2*v,-7.1+sin(q*1.1)*5]};plate(b,9,3,rig(S+'Hand'),{rim:.36})}
 hand(S,SKN,NAIL,.9);
 /* ---- shoulders: four plates that lie over each other, a tall gold rim towards her neck, and a round pearl where the strap ends ---- */
 const cap=(x0,x1,r0,r1,am,w,yo,bulge,dip)=>{const at=(u,v)=>{const q=u*2-1,a=q*am,r=mix(r0,r1,v)+bulge*sin(v*PI*.9);return[(mix(x0,x1,v)+dip*v*(1-q*q))*s,143.1+yo+cos(a)*r,-7+sin(a)*r*1.05]};const P=plate(at,17,6,w,{th:.7,rims:'lr',rim:.42});cord(P[5],.6,GOLD,w,G,6);return at};
 const w1=rig([S+'Shoulder',.5],[S+'Arm',.5]),w2=rig(S+'Arm');cap(29,35.2,6.9,6.7,1.25,w2,.1,.3,2.0);cap(25,31.4,7.7,7.8,1.38,w2,.1,.4,2.2);cap(20.5,27.2,8.6,9,1.5,rig([S+'Shoulder',.15],[S+'Arm',.85]),.1,.5,2.2);const D=cap(11.2,22.6,8.4,9.7,1.6,w1,.4,1.5,1.8);
 for(const q of[.3,.5,.7])cord([.12,.4,.75,.96].map((v,i)=>{const p=D(mix(q,(q-.5)*1.3+.5,v),v);p[1]+=.12;p[0]+=s*.1;return p}),.16,VEIN,w1,0,4);
 {const N=15,P=[0,.5,1].map(v=>Array.from({length:N},(_,j)=>{const q=j/(N-1)*2-1,a=q*1.5,r=8.5+v*(1.6+3.6*max(0,1-abs(q-.02)*1.5)**1.2);return[(11.8-v*.9+.9*sin(v*PI))*s,143.2+cos(a)*r,-7+sin(a)*r*1.05]}));sheet(P,.7,GOLD,GOLD2,w1,G);cord(P[2],.4,PALE,w1,G,5)}
 {const o=[s*12.4,137.6,7.2],q=new T.Quaternion().setFromUnitVectors(V(0,0,1),V(s*.45,.1,1).normalize()),P=(g,c,k)=>add([[g.applyQuaternion(q).translate(...o),c,k]],rig('Spine2'));P(new T.CylinderGeometry(2.5,2.7,1.2,18).rotateX(PI/2),GOLD,G);P(new T.TorusGeometry(2.1,.35,6,18).translate(0,0,.7),PALE,G);P(new T.SphereGeometry(1.6,14,8).scale(1,1,.6).translate(0,0,.6),'#c8eaf6')}}
/* ---- collar of pearl, open in front, and a net of gold with a stone on her chest ---- */
{const wK=(x,y)=>lin(y,[['Spine2',147],['Neck',155]]),at=(u,v)=>{const g=.42+.10*v,q=mix(g,TAU-g,u),y=mix(154.2,144.4,v),e=1-ss(0,.13,min(u,1-u)),r=mix(6.9,8.3,v**1.6);return[sin(q)*r*1.04,y+e*(1-v)*1.1,cos(q)*r-4.5]};plate(at,27,5,wK,{rim:.5,th:.7});
 const n=(a,y,o=.9)=>{const k=ss(147,138,y);return[sin(a)*mix(8.6,11.6,k),y,mix(-4.6,-3.6,k)+cos(a)*mix(8.8,11.6,k)+o*.3]},w=rig('Spine2'),C=(l,r=.3,c=GOLD)=>cord(l.map(([a,y])=>n(a,y)),r,c,w,G,5);
 C([[-1.15,145.6],[-.6,143.6],[0,142.2],[.6,143.6],[1.15,145.6]],.42);C([[-1.1,142.6],[-.7,140.6],[-.3,138.8],[0,136.6],[.3,138.8],[.7,140.6],[1.1,142.6]],.36);for(const s of[-1,1]){C([[s*.16,142.2],[s*.34,139.2],[s*.55,142.9],[s*.74,140.9],[s*.92,144.2],[s*1.08,142.8]],.24,PALE);C([[s*.3,142.6],[s*.5,140.2],[s*.72,143.6],[s*.9,141.6]],.22);C([[s*.62,140.4],[s*.56,138.9],[s*.44,139.4]],.22)}
 gem(n(0,139.6,3),[0,.25,1],1.25,2.1,w,1.5)}
/* ---- legs ---- */
const LEGR=[[40,5.2,5.9,-1.3],[46,5.5,6.3,-.6],[52,5.9,6.6,-.1],[58,6.3,7,.1],[67,7.5,8.2,0],[78,8.7,9.5,-.3],[88,9.2,10.2,-.6],[97,8.6,9.6,-.6]],XK=y=>mix(1,.84,ss(80,100,y));
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wL(S),X=8.2*s,LR=(R,c,w=W,N=18,k=0)=>add([[tubeR('y',R.map(r=>[r[0],r[1],r[2],r[3]||0,X*XK(r[0])]),N,3),c,k]],w),gw=rig(S+'Leg'),lg=(a,y,o)=>{const r=ringAt(LEGR,y);return[X*XK(y)+s*sin(a)*(r[1]+o),y,r[3]+cos(a)*(r[2]+o)]};
 LR(LEGR,SEA);for(const a of[-.35,.25])cord([66,74,82,90].map(y=>lg(a,y,.08)),.18,SEA2,W,0,4);
 /* scales on the outside of her thigh. Their edge runs from her hip down to the inside of her knee, with a line of light along it */
 {const IN=v=>mix(.75,-1.15,ss(.0,.86,v)**1.15),at=(u,v)=>{const y=mix(87,57.5-2.6*max(0,1-abs(mix(IN(v),2.75,u))*1.1)*ss(.6,1,v),v);return lg(mix(IN(v),2.75,u),y,.75)},P=plate(at,17,12,W,{rims:'b',rim:.5,th:.5});scales((u,v)=>at(.03+.95*u,v*.985),5,7,W,pearl,{lift:.3,from:V(X,72,-.3)});cord(P.map(q=>{const p=[...q[0]];p[2]+=.15;return p}),.42,GLOW,W,L_,6);cord([.06,.25,.45,.65,.84].map(v=>lg(IN(v)-.42,mix(87,57.5,v),.15)),.26,GLOW,W,L_,5)}
 /* knee */
 {const w=rig([S+'UpLeg',.42],[S+'Leg',.58]),n=9,P=Array.from({length:n},(_,i)=>{const v=i/(n-1),y=mix(60.6,42.6,v),h=(v<.45?(v/.45)**.72:((1-v)/.55)**.62)*5.3+.05;return Array.from({length:9},(_,j)=>{const u=j/4-1;return[X+u*h,y,7.6+2.5*Math.sqrt(max(0,1-(u*.92)**2))*Math.sqrt(max(.02,1-((v-.45)*1.35)**2))-.5*u*u]})});sheet(P,.8,PEARL,PEARL2,w);const E=[...P.map(r=>r[8]),...P.map(r=>r[0]).reverse()].filter((_,i)=>i%2===0);cord([...E,E[0]],.62,GOLD,w,G,6);for(const q of[-1,1])cord([[q*1.2,57],[q*2.6,54],[q*2.0,50.4],[q*.5,48.4]].map(([x,y])=>[X+x,y,10.2-abs(x)*.16-abs(y-53)*.06]),.15,VEIN,w,0,4)}
 /* greave: pearl from knee to ankle, a gold point below the knee, lines of light that run down to the middle */
 const GR=[[8.6,6.6,7.6,-3.2],[10.4,6.0,7,-3.2],[14,5.6,6.7,-3.0],[20,5.9,7.2,-2.6],[28,7,8.4,-1.9],[35,7.5,8.9,-1.3],[41,7.2,8.5,-.9],[44,7.4,8.6,-.6]],gr=(a,y,o)=>{const r=ringAt(GR,y);return[X+s*sin(a)*(r[1]+o),y,r[3]+cos(a)*(r[2]+o)]};
 LR([[6,4.7,5.6,-3.6],[12,4.8,5.9,-3.4]],SEA2,gw);{const P=[44,40,36,31,26,21,16,12,9].map((y,i)=>Array.from({length:25},(_,j)=>{const a=(j/24*2-1)*PI,f=max(0,cos(a));return gr(a,y-(i===0?3.2*f**3:i===8?-1.3*(1-f)+1.1*f**4:0),0)}));sheet(P,.7,PEARL,PEARL2,gw);cord(P[8],.6,GOLD,gw,G,6);cord(P[0],.5,GOLD,gw,G,6);
  const N=13,Q=[0,.5,1].map(v=>Array.from({length:N},(_,j)=>{const q=j/(N-1)*2-1,f=(1-abs(q))**1.15;return gr(q*1.25,mix(43.6-2.6*(1-abs(q)),40.6-10.4*f,v),.6+.35*sin(v*PI))}));sheet(Q,.5,GOLD,GOLD2,gw,G);cord(Q[2],.34,PALE,gw,G,5);
  for(const q of[-1,1])cord([[q*1.3,35.6],[q*.95,33],[q*.55,28.6],[q*.2,22.4]].map(([a,y])=>gr(a,y,.22)),.36,GLOW,gw,L_,5);cord([28,22,15].map(y=>gr(0,y,.18)),.16,VEIN,gw,0,4);for(const q of[-1,1])cord([[q*.9,27],[q*1.15,21],[q*.7,14.4]].map(([a,y])=>gr(a,y,.16)),.15,VEIN,gw,0,4)}
 /* shoes: plates of pearl over a dark boot */
 const F=(R,c,w=wF(S))=>add([[tubeR('z',R.map(r=>[...r,X]),14,3),c]],w);F([[-10.2,3,2.8,3.8],[-8.3,4.1,4.4,4.9],[-3,4.5,6.2,6.4],[2,4.6,5.5,5.9],[7,4.8,4.2,4.6],[12,4.6,3.3,3.6],[15.6,3.5,2.5,2.9],[18,1.7,1.2,2]],PEARL);F([[-10.8,3.4,1,1],[-8,4.5,1.2,1],[0,4.4,1.2,1],[8,5.2,1.2,1],[14,4.7,1.2,1],[18.8,2.0,.9,1]],SOLE);
 for(const[z0,z1,r,h,w]of[[-1.2,4.4,5.3,6.9,rig(S+'Foot')],[3.6,9.2,5.25,5.3,wF(S)],[8.4,13.2,5.1,3.9,wF(S)]]){const P=[0,.5,1].map(t=>Array.from({length:11},(_,j)=>{const a=mix(-1.45,1.45,j/10);return[X+sin(a)*r,2.2+cos(a)*(h-(h*.16)*t)+.2+(z0<0?2.1*(1-t):0),mix(z0,z1,t)+1.2*cos(a)*t]}));sheet(P,.5,PEARL,PEARL2,w);cord(P[2],.28,VEIN,w,0,5)}}
};

/* ---- head ---- */
const HAIR=['#1a1a22','#23242f','#121218','#31384a'];
const PV=[0,155.5,-2.8],shrink=p=>{const k=ss(152,160,p.y),t=(v,i,s)=>PV[i]+(v-PV[i])*mix(1,s,k);return p.set(t(p.x,0,.845),t(p.y,1,.89),t(p.z,2,.865))};
const SKULL=[[157.6,.5,.7,5.9],[158.1,2.0,1.9,5.3],[159.1,3.5,4,3.8],[160.7,5.0,6.2,2.2],[162.6,6.3,7.9,.8],[165,7.3,9.2,0],[167.6,8.0,10,-.6],[170.2,8.3,10.5,-1],[172.8,8.6,10.8,-1.4],[175.6,8.7,11,-1.7],[178.8,8.4,10.5,-1.8],[181.8,7,8.8,-1.9],[184.2,4.4,5.6,-2],[185.2,.3,.4,-2]];
const NOSE=[[171.4,0,.8],[170.4,.2,.7],[169,.5,.66],[167.6,1.0,.72],[166.4,1.6,.92],[165.7,1.85,1.06],[165.2,1.6,1.1],[164.8,.6,1],[164.4,0,.9]],bump=(x,y,a,b,w,h)=>Math.exp(-(((x-a)/w)**2)-(((y-b)/h)**2));
const front=(x,y)=>{x=abs(x);let i=0;while(i<NOSE.length-2&&NOSE[i+1][0]>y)i++;const p=NOSE[i],q=NOSE[i+1],t=max(0,min(1,(p[0]-y)/(p[0]-q[0]))),h=mix(p[1],q[1],t),w=mix(p[2],q[2],t);
 return h*max(0,1-(x/(1.75*w))**2)**1.4+.35*bump(x,y,1,165.3,.5,.5)+.3*bump(x,y,2.8,171.9,2.8,.8)-.75*bump(x,y,3.7,169.8,1.9,1.1)+.4*bump(x,y,3.9,169.6,1.4,.8)+.45*bump(x,y,5.3,166.8,1.9,1.3)-.15*bump(x,y,5,163.6,1.7,1.5)+.75*bump(x,y,0,162.3,2.1,.75)+.6*bump(x,y,0,161.3,1.7,.65)-.25*bump(x,y,0,160.2,1.5,.5)+.5*bump(x,y,0,159,1.5,.9)};
const q0=V(0,0,0);
const faceG=()=>{const N=21,A=[];for(let i=-N;i<=N;i++)A.push(Math.sign(i)*(abs(i)/N)**1.45*PI*.5);for(let i=1;i<11;i++)A.push(PI*.5+i/11*PI);
 const v=[],n=[],uv=[],ix=[],si=[],sw=[],put=(g,pic,w)=>{const b=v.length/3,p=g.attributes.position,m=g.attributes.normal;for(let i=0;i<p.count;i++){v.push(p.getX(i),p.getY(i),p.getZ(i));n.push(m.getX(i),m.getY(i),m.getZ(i));uv.push(...pic(p.getX(i),p.getY(i),p.getZ(i)));const l=w(p.getX(i),p.getY(i));for(let k=0;k<4;k++){si.push(l[k]?bi(l[k][0]):0);sw.push(l[k]?l[k][1]:0)}}for(const i of g.index.array)ix.push(b+i)};
 const P=cr(SKULL,5).map(([y,w,d,z])=>A.map(a=>{const c=cos(a),x=sin(a)*w;return[x,y,z+c*d*(c>0?1-.05*c*c*c:1)+(c>0?front(x,y)*ss(0,.4,c):0)]})),hw=[['Head',1]],plain=[.96,.5],dim=[.992,.5];
 {const g=out(gridG(P,1)),p=g.attributes.position;for(let i=0;i<p.count;i++)shrink(q0.fromBufferAttribute(p,i)).toArray(p.array,i*3);g.computeVertexNormals();const raw=P.flat();let i=0;put(g,()=>{const[x,y,z]=raw[i++];return[z<-1.6?x<0?.03:.96:.5+x/20,(y-157)/30]},()=>hw)}
 const ear=(s,x,y,z,r,pic)=>{const g=xf(new T.SphereGeometry(1,14,10),s*x,y,z,r,[-.16,s*.42,s*-.10]),p=g.attributes.position;for(let i=0;i<p.count;i++){q0.fromBufferAttribute(p,i);if(q0.y<y)q0.z+=(q0.y-y)*-.18;shrink(q0).toArray(p.array,i*3)}g.computeVertexNormals();put(g,()=>pic,()=>hw)};
 for(const s of[-1,1])ear(s,8.5,168.2,-2.4,[.85,2.4,1.5],plain);const skinOnly=ix.length;for(const s of[-1,1]){ear(s,8.98,168.7,-2.2,[.5,1.5,.85],dim)}
 {const g=tubeR('y',[[145,6,6,-4.7],[149,5,5.2,-4.5],[154,4.5,4.9,-3.9],[160,4.5,5.2,-3.1],[163,4.6,5.4,-2.8]],18,3);put(g,(x,y)=>y>153.4?dim:plain,(x,y)=>lin(y,[['Neck',153],['Head',160]]))}
 const g=new T.BufferGeometry(),f=(k,a,m)=>g.setAttribute(k,new T.Float32BufferAttribute(a,m));f('position',v,3);f('normal',n,3);f('uv',uv,2);f('skinWeight',sw,4);g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setIndex(ix);const e=g.clone();e.setIndex(ix.slice(0,skinOnly));return[g,e]};
/* a place on her tiara: a round her head, h above its ring, d outwards */
const ring=(a,h,d=0)=>{const c=cos(a);return[sin(a)*(9.9+d),177.6+h+1.6*c-2.6*(1-c),-1.9+c*(12.4+d)]};
/* where her long hair begins (skeleton, T-pose) */
export const TAIL=shrink(V(0,183.4,-13.4));
const head=()=>{
add([[xf(new T.SphereGeometry(1,26,14,0,TAU,0,1.78),0,173.2,-2.6,[9.5,12.7,11.7],[-.5,0,0]),HAIR[2]]],wH);
/* a place on her hair: az round her (0 in front, to her left), y high, d off the skin */
const hp=(az,y,d)=>{const a=az*PI/180,c=y>173?Math.sqrt(max(.02,1-((y-173)/12.9)**2)):1-.10*((173-y)/13);return V(sin(a)*(8.9*c+d),y,-1.8+cos(a)*(11.2*c+d))};
const LK=(r,m,t,w,k=0,th=.34)=>lock(hp(...r),hp(...m),hp(...t),w,HAIR[k],th),KN=[180,183.4,1.6];
/* everything is combed back from a parting in the middle, up to the knot */
for(const s of[-1,1]){const k=s>0?0:1,L=(r,m,t,...o)=>LK([s*r[0],r[1],r[2]],[s*m[0],m[1],m[2]],[s*t[0],t[1],t[2]],...o);
 L([5,183.6,.5],[38,176.6,1.9],[92,170.2,1.6],3.3,k);L([10,184.6,.6],[56,180.2,1.8],[118,175,1.5],3.5,1-k);L([20,185.2,.6],[80,183,1.7],[150,180.6,1.6],3.6,k*3);L([3,182.8,.5],[22,176.8,1.5],[64,169.4,1.5],2.2,1-k);
 L([70,173.5,.8],[112,173,1.5],[168,181,1.5],3.6,k);L([84,168.6,.8],[122,168.6,1.5],[170,180,1.5],3.4,1-k);L([104,163.8,.6],[138,166,1.4],[174,179.4,1.5],3.3,k);L([128,161,.5],[150,166,1.3],[177,179,1.5],3.0,1-k);L([156,160,.4],[165,167,1.3],[179,178.8,1.5],2.9,3*k);L([64,178,.8],[104,178.6,1.7],[160,182.4,1.7],3.4,1-k);
 /* loose strands in front of her ears */{const a=hp(s*58,174,1.1),b=V(s*9.4,164.4,3.4),c=V(s*8.0,151.6,2.8);lock(a,b,c,1.35,HAIR[k],.45);lock(hp(s*66,172,1.1),V(s*9.9,163,1.2),V(s*9.6,154.6,-.6),1.0,HAIR[3],.45)}
 /* a string of pearls from the tiara to the knot */for(let i=0;i<11;i++){const t=i/10,p=hp(s*mix(84,164,t),mix(174.6,180.6,t)-2.2*sin(t*PI),2.3);add([[new T.SphereGeometry(.62,7,5).translate(p.x,p.y,p.z),'#f6efe2']],wH)}}
/* the knot, with a ring of pearls round it */
{const o=V(0,181.8,-13.6),d=V(0,.55,-.84).normalize(),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),d);add([[new T.SphereGeometry(3.9,14,10).scale(1,1,.9).applyQuaternion(q).translate(o.x,o.y,o.z),HAIR[1]],[new T.TorusGeometry(3.2,.7,6,16).applyQuaternion(q).translate(o.x,o.y+1.2,o.z-1.7),GOLD,G]],wH);for(let i=0;i<14;i++){const a=i/14*TAU,p=V(cos(a)*3.7,sin(a)*3.7,0).applyQuaternion(q).add(o).add(V(0,1.1,-1.8));add([[new T.SphereGeometry(.68,7,5).translate(p.x,p.y,p.z),'#f6efe2']],wH)}}
/* tiara: a gold band with points like the crest of a wave, a stone in the middle */
{const A=1.5,n=21;cord(Array.from({length:n},(_,i)=>ring((i/(n-1)*2-1)*A,-.9,.1)),.55,GOLD,wH,G,6);cord(Array.from({length:n},(_,i)=>ring((i/(n-1)*2-1)*A,.7,.2)),.42,PALE,wH,G,6);cord(Array.from({length:n},(_,i)=>ring((i/(n-1)*2-1)*.8,-1.9,-.2)),.5,'#1f7f74',wH,0,5);
 for(const[a,l,b,w]of[[0,9.4,0,2.1],[.30,6.2,.05,1.7],[.60,5.2,.10,1.5],[.92,3.9,.13,1.2],[1.24,2.9,.16,.9]])for(const s of a?[1,-1]:[1]){const R=[];for(let i=0;i<=6;i++){const k=i/6,o=V(...ring(s*(a+b*k*k),l*k,.35*k)),t=V(...ring(s*(a+.02),0)).sub(V(...ring(s*(a-.02),0))).normalize().multiplyScalar(s||1),N=V(sin(s*a),0,cos(s*a)),q=max(.04,w*(1-k)**1.25);R.push([[1,0],[0,.5],[-1,0],[0,-.5]].map(([u,v])=>o.clone().addScaledVector(t,u*q).addScaledVector(N,v*min(1.1,q+.15)).toArray()))}fine(out(gridG(R,1)),GOLD,wH,G)}
 gem(ring(0,3.5,.8),[0,.1,1],1.05,2.0,wH,1.4);for(const s of[-1,1])gem(ring(s*.36,1.5,.8),[s*.36,.1,1],.55,.8,wH,1.5)}
/* drops of gold at her ears */
for(const s of[-1,1])add([[xf(new T.OctahedronGeometry(1,0),s*9.3,164.2,-2.2,[.5,1.2,.5]),GOLD,G]],wH)};

/* ---- her face, painted. shut: 1 with closed lids, 2 only what glows, on black ---- */
const face=shut=>{const c=document.createElement('canvas');c.width=640;c.height=960;const x=c.getContext('2d'),X=v=>320+v*32,Y=v=>(187-v)*32,INK='#1b1214',ONLY=shut===2;x.fillStyle=ONLY?'#000':SKN;x.fillRect(0,0,640,960);x.lineCap=x.lineJoin='round';
 const P=(p,f,s,w)=>{x.beginPath();p.forEach((q,i)=>i?q.length===4?x.quadraticCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3])):x.lineTo(X(q[0]),Y(q[1])):x.moveTo(X(q[0]),Y(q[1])));if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke()}};
 /* light on her cheekbones, like the inside of a shell */
 const mark=col=>{for(const s of[-1,1])P([[s*7.5,168.9],[s*7.3,167,s*5.0,166.3],[s*6.9,166.3,s*7.9,168.2],[s*7.8,168.7,s*7.5,168.9]],col)};
 if(ONLY)mark('#3fd8e0');else{const D='#b9775a',D2='#cb8b67';x.fillStyle='#bd8060';x.fillRect(622,0,18,960);
 P([[-9,181],[-9,173.6],[-6.6,174.6,-4.8,176.6],[-2.4,179.4,0,179.9],[2.4,179.4,4.8,176.6],[6.6,174.6,9,173.6],[9,181]],D2);
 for(const s of[-1,1]){P([[s*8.6,165.4],[s*6.7,164.4,s*4.5,160.8],[s*5.6,159.4,s*8.6,160]],D2);x.globalAlpha=.35;P([[s*3.9,166.6],[s*6.2,168,s*7.6,166.2],[s*6.6,164.2,s*3.9,166.6]],'#d9755c');x.globalAlpha=1;P([[s*1.7,170.4],[s*3.2,171.9,s*5.6,171.5],[s*4.2,170.9,s*2.4,169.7],[s*2,169.8,s*1.7,170.4]],D2)}
 P([[.7,170],[.95,168,1.2,166.5],[1.6,165.9,1.3,165.2],[.85,165.5,.6,166],[.55,168,.7,170]],D2);P([[-1.2,165],[0,164.2,1.2,165],[.6,164.9,0,164.7],[-.6,164.9,-1.2,165]],D);mark('#f3e6e0');
 for(const s of[-1,1]){const e=(a,b)=>[s*a,b],E=(a,b,c,d)=>[s*a,b,s*c,d];
  if(shut===1){P([e(1.95,169.1),E(3.9,168.1,6.2,169.3)],0,INK,11);P([e(6.2,169.3),e(6.9,169.9)],0,INK,8)}else{const lid=()=>P([e(1.9,169.05),E(2.6,170.6,4,170.75),E(5.4,170.7,6.2,169.95),E(5.3,168.6,4,168.5),E(2.7,168.45,1.9,169.05)],'#fbf6f0');x.save();lid();x.clip();for(const[r,q]of[[31,'#123a34'],[27,'#2f8f7a'],[18,'#62c9a4'],[11,'#0c1f1e']]){x.fillStyle=q;x.beginPath();x.ellipse(X(s*3.95),Y(169.7),r,r*1.12,0,0,7);x.fill()}x.fillStyle='#2a101855';x.fillRect(X(-9),Y(171),600,24);x.fillStyle='#fff';x.beginPath();x.arc(X(s*3.95-.28),Y(170.1),6.5,0,7);x.fill();x.beginPath();x.arc(X(s*3.95+.3),Y(169.25),3,0,7);x.fill();x.restore();
   P([e(1.75,168.95),E(2.5,170.8,4,171.05),E(5.6,171.1,7.15,170.75),E(6.5,170.2,6.1,169.85),E(5.2,170.62,4,170.62),E(2.8,170.5,1.75,168.95)],INK,INK,4);P([e(2.8,168.45),E(4.4,168.15,6,169.5)],0,'#7a4636',4.5);P([e(2.6,171.5),E(4.2,172,6.2,171.5)],0,'#a8664c',4)}
  /* brows: dark, clearly drawn, a little lower in the middle */P([e(1.35,171.75),E(1.2,172.3,1.5,172.65),E(3.8,173.6,5.8,173.85),E(7.0,173.5,7.7,172.4),E(6.5,173.05,5.6,173.0),E(3.5,172.6,1.35,171.75)],INK,INK,4)}
 P([[-1.1,165.15],[-.8,164.85,-.4,164.95]],0,'#7f4434',5);P([[1.1,165.15],[.8,164.85,.4,164.95]],0,'#7f4434',5);
 /* lips: closed and calm */P([[-2.25,162.05],[-1.1,162.95,-.4,162.95],[0,162.7,.4,162.95],[1.1,162.95,2.25,162.05],[1,161.9,0,161.95],[-1,161.9,-2.25,162.05]],'#a04f48');P([[-2.25,162.05],[0,161.8,2.25,162.05],[1.3,160.75,0,160.7],[-1.3,160.75,-2.25,162.05]],'#bb655a');P([[-2.35,162.05],[-1,161.95,0,162.0],[1,161.95,2.35,162.05]],0,'#5a2420',6);P([[-.7,161.25],[0,161.1,.7,161.25]],0,'#db8f80',6);P([[-.9,160],[0,159.8,.9,160]],0,D,5)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};

/* pearl is never one colour: it plays from blue to rose to cream along her body */
const nacre=B=>{const a=new T.Color(PEARL),T_=['#b9cfe6','#dccbd8','#ddd6c4','#bcdcd8'].map(c=>new T.Color(c)),c=new T.Color();for(let i=0;i<B.c.length;i+=3){if(abs(B.c[i]-a.r)+abs(B.c[i+1]-a.g)+abs(B.c[i+2]-a.b)>.32||B.k[i/3]||B.c[i+2]<.55)continue;const x=B.p[i],y=B.p[i+1],z=B.p[i+2],q=(sin(x*.23+y*.17)+sin(z*.31-y*.11+2)+2)/4*3.999,j=min(3,q|0);c.setRGB(B.c[i],B.c[i+1],B.c[i+2]);c.lerp(T_[j].clone().lerp(T_[(j+1)%4],q-j),.55);B.c[i]=c.r;B.c[i+1]=c.g;B.c[i+2]=c.b}};
const day={value:1};
export const dress=()=>{const B=mkBuf(),D=mkBuf(),paint=mat.clone();paint.onBeforeCompile=mat.onBeforeCompile;into(B);body();into(D);head();nacre(B);
 {const p=V(0,0,0),H=bi('Head');for(let i=0;i<D.p.length;i+=3)if(D.si[i/3*4]===H){p.fromArray(D.p,i);shrink(p).toArray(D.p,i)}}const[fg,fe]=faceG(),gB=buf(B),gD=buf(D);wear(paint,kindsOf(gB,gD));
 const b=[skin(gB,paint),skin(buf(B,1),inkH)],h=[skin(gD,paint),skin(buf(D,1),inkH)],FT=[face(0),face(1)],faceM=new T.MeshToonMaterial({gradientMap:ramp,map:FT[0],emissive:'#ffffff',emissiveMap:face(2),emissiveIntensity:.1}),f=skin(fg,faceM),edge=skin(fe,inkH);
 /* in the shade her skin stays warm */faceM.onBeforeCompile=q=>{q.uniforms.uDay=day;q.fragmentShader='uniform float uDay;\n'+q.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=max(outgoingLight,diffuseColor.rgb*vec3(.78,.62,.58)*uDay);\n#include <opaque_fragment>')};h.push(f,edge);
 for(const m of[b[0],h[0],f])m.castShadow=m.receiveShadow=true;f.receiveShadow=false;for(const m of[...b,...h])m.visible=false;
 const light=(k,n)=>{day.value=1-.55*n;faceM.emissiveIntensity=faceM.map===FT[1]?.05:.06+.25*n+.9*k};
 /* through her own eyes the plates on her shoulders would fill the picture: only her arms stay */
 const UP=['LeftShoulder','LeftArm','RightShoulder','RightArm','Spine2','Spine1'].map(bi),IX=b.map(m=>{const g=m.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=[];for(let i=0;i<p.count;i+=3){let w=0,far=0;for(let j=i;j<i+3;j++){for(let n=0;n<4;n++)if(UP.includes(si.getComponent(j,n)))w+=sw.getComponent(j,n)/3;far=max(far,hypot(p.getY(j)-144.1,p.getZ(j)+7.1))}const arm=abs(p.getX(i))>24&&far<6.4;if(arm||!(w>.5))ix.push(i,i+1,i+2)}return new T.Uint32BufferAttribute(ix,1)});
 let own=false;const eyes=k=>{if(k!==own){own=k;b.forEach((m,i)=>m.geometry.setIndex(k?IX[i]:null))}};
 return{body:b,head:h,faceM,FT,light,eyes,paint}};
