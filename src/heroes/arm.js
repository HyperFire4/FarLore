/* An arm whose hand holds something, bent the way a real one can be bent.
   Where the thing is and which way it points is given. Two things are still free: the elbow can swing round the line from shoulder to hand, and the fist can turn round
   what it holds. Of all these ways the most comfortable one is taken: a wrist bends a little to the sides and more up and down, it does not turn by itself,
   the forearm turns a quarter to either side, and the elbow hangs low. Centimetres, in the frame of the whole figure. HOW THE HAND LIES IN THE T-POSE: arm along x, thumb forwards, back of the hand up */
import * as T from 'three';
import {BP,BQ,PAR} from '../world/hero.js';
import {MP,MQ,LQ,ARM,refresh} from '../world/animation.js';
const {sin,cos,abs,min,max,sqrt,atan2,PI}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),D=PI/180;
export const SLANT=.42,OFF=[8.9,-3.35,.2];
/* how far joints go, in degrees: the forearm's turn, the wrist towards the little finger, towards the thumb, up or down */
export const LIMIT={roll:78,little:-34,thumb:24,flex:58};
const sB=sin(SLANT),cB=cos(SLANT);
/* one way to hold it, and how uncomfortable that is */
const W={u:V(),f:V(),e:V(),E:V(),Eu:V(),Y:V(),Hx:V(),Hz:V(),Z:V(),roll:0,dev:0,flex:0,cost:0},C=V(),n=V(),q=V(),t=V(),p1=V(),q1=V(),p2=V(),q2=V(),X0=V(),Z0=V(),U0=V(),K=V();
const over=(v,l)=>{const x=max(0,abs(v)-l)/12;return x*x*3};
const way=(s,a,g,d,l1,l2,phi,psi,was,hold)=>{const w=W;
 w.Y.copy(p1).multiplyScalar(cos(phi)).addScaledVector(q1,sin(phi));C.crossVectors(d,w.Y);w.Hx.copy(d).multiplyScalar(sB).addScaledVector(C,-s*cB);w.Hz.copy(d).multiplyScalar(cB).addScaledVector(C,s*sB);
 n.copy(g).addScaledVector(w.Hx,-OFF[0]).addScaledVector(w.Y,-OFF[1]).addScaledVector(w.Hz,-OFF[2]).sub(a);let L=n.length();n.divideScalar(L);const far=max(0,L-(l1+l2-.8));L=min(l1+l2-.8,max(6,L));
 p2.copy(K).addScaledVector(n,-K.dot(n)).normalize();q2.crossVectors(n,p2);w.e.copy(p2).multiplyScalar(cos(psi)).addScaledVector(q2,sin(psi));
 const c=(l1*l1+L*L-l2*l2)/(2*l1*L),h=sqrt(max(0,1-c*c));w.u.copy(n).multiplyScalar(c).addScaledVector(w.e,h);w.f.copy(n).multiplyScalar(L).addScaledVector(w.u,-l1).normalize();
 /* the inside of the elbow, seen from the forearm and from the upper arm */w.E.copy(w.e).multiplyScalar(-1).addScaledVector(w.f,w.e.dot(w.f)).normalize();w.Eu.copy(w.e).multiplyScalar(-1).addScaledVector(w.u,w.e.dot(w.u)).normalize();
 const fx=max(-1,min(1,w.Hx.dot(w.f))),by=Math.acos(fx),per=by/max(1e-4,sin(by))/D;/* the whole bend, shared out to its two directions */w.dev=-w.f.dot(w.Hz)*per;w.flex=w.f.dot(w.Y)*per;w.Z.copy(w.Hz).addScaledVector(t.copy(w.Hx).add(w.f),-w.Hz.dot(w.f)/max(.05,1+fx)).normalize();
 w.roll=atan2(t.crossVectors(w.E,w.Z).dot(w.f),w.E.dot(w.Z))/D;
 /* how far the upper arm is turned in the shoulder */t.copy(Z0).addScaledVector(q.copy(X0).add(w.u),-Z0.dot(w.u)/max(.1,1+X0.dot(w.u))).normalize();const tw=atan2(q.crossVectors(t,w.Eu).dot(w.u),t.dot(w.Eu))/D;
 const side=X0.dot(w.u)*l1,front=Z0.dot(w.u)*l1;
 w.cost=(w.roll/60)**2+(w.dev/24)**2+(w.flex/42)**2+over(w.roll,LIMIT.roll)+over(w.dev-(LIMIT.little+LIMIT.thumb)/2,(LIMIT.thumb-LIMIT.little)/2)+over(w.flex,LIMIT.flex)
  +.5*(tw/70)**2+over(tw,95)*.5+1.1*(1-w.e.dot(p2))+1.6*max(0,w.e.dot(U0))**2+(front<12?.06*max(0,-4-side)**2:0)+.12*far*far;
 if(was.on)w.cost+=hold*(2-w.Y.dot(was.y)-w.e.dot(was.e));return w.cost};
const m1=new T.Matrix4(),m2=new T.Matrix4(),z1=V(),z2=V(),Q=()=>new T.Quaternion(),turn=(x,z,s,o)=>{z1.crossVectors(z,x);m1.makeBasis(x,z1,z);m2.makeBasis(t.set(s,0,0),q.set(0,s,0),z2.set(0,0,1)).transpose();return o.setFromRotationMatrix(m1.multiply(m2))};
const uq=Q(),fq=Q(),hq=Q(),r1=Q(),r2=Q(),OLD=[Q(),Q(),Q()],y=V(),e=V(),ax=V(),ZF=V();
export const memory=()=>({on:false,y:V(),e:V(),side:0});
/* i: 0 left, 1 right. g: the middle of what he holds, d: which way it points on the side of the thumb, k: where the elbow would like to be, chest: how the chest is turned,
   w: how much of all this, mem: how it was a moment ago (each use has its own), firm: the thing must point exactly there, else it gives way when the wrist can do no more, quick: how fast fist and elbow may turn over, degrees a second */
export const hold=(i,g,d,k,chest,w,mem,dt,firm,quick=1500)=>{if(w<.005){mem.on=false;return}const s=i?-1:1,[A,B,H]=ARM[i],a=MP[A],l1=BP[B].distanceTo(BP[A]),l2=BP[H].distanceTo(BP[B]);
 X0.set(s,0,0).applyQuaternion(chest);Z0.set(0,0,1).applyQuaternion(chest);U0.set(0,1,0).applyQuaternion(chest);K.copy(k);
 p1.set(0,1,0);if(abs(d.y)>.8)p1.set(0,0,1);p1.addScaledVector(d,-p1.dot(d)).normalize();q1.crossVectors(d,p1);
 /* as it was: turned along with the chest */if(mem.on){y.copy(mem.y).applyQuaternion(chest);e.copy(mem.e).applyQuaternion(chest)}const was={on:mem.on,y,e},keep=dt>0?min(7,.12/dt):7,go=(f,p)=>way(s,a,g,d,l1,l2,f,p,was,keep);
 let bf=0,bp=0,b=1e9;for(let j=0;j<12;j++)for(let m=-4;m<=4;m++){const f=j*PI/6,p=m*PI/4.5,c=go(f,p);if(c<b){b=c;bf=f;bp=p}}
 for(let h=PI/12;h>.006;h/=2)for(let r=0;r<2;r++){const f0=bf,p0=bp;for(const[x,z]of[[h,0],[-h,0],[0,h],[0,-h]]){const c=go(f0+x,p0+z);if(c<b){b=c;bf=f0+x;bp=p0+z}}}
 /* from one way to another he turns over, he does not jump */if(mem.on){const m=quick*D*max(.006,min(dt,.05)),near=(x,v,r,c)=>{const o=atan2(v.dot(c),v.dot(r)),g=atan2(sin(x-o),cos(x-o));return o+max(-m,min(m,g))};bf=near(bf,y,p1,q1);go(bf,bp);bp=near(bp,e,p2,q2)}
 go(bf,bp);const o=W;r1.copy(chest).invert();mem.on=true;mem.y.copy(o.Y).applyQuaternion(r1);mem.e.copy(o.e).applyQuaternion(r1);
 /* past half a turn it would come out on the other side: it stays on the side it was */if(was.on&&abs(o.roll)>110&&o.roll*mem.side<0)o.roll+=o.roll<0?360:-360;mem.side=o.roll;
 const roll=max(-LIMIT.roll,min(LIMIT.roll,o.roll)),bend=Math.acos(max(-1,min(1,o.Hx.dot(o.f)))),lim=(()=>{const x=o.dev>0?o.dev/LIMIT.thumb:o.dev/LIMIT.little,z=abs(o.flex)/LIMIT.flex,m=max(x,z);return m>1&&!firm?1/m:1})();
 mem.roll=o.roll;mem.dev=o.dev;mem.flex=o.flex;
 ax.crossVectors(o.f,o.Hx);if(ax.lengthSq()>1e-8)ax.normalize();const R=firm?o.roll:roll;ax.applyQuaternion(r2.setFromAxisAngle(o.f,(R-o.roll)*D));
 turn(o.u,o.Eu,s,uq);/* most of the turn lies in the forearm, a little is seen at the wrist */ZF.copy(o.E).applyQuaternion(r1.setFromAxisAngle(o.f,R*D*.7));turn(o.f,ZF,s,fq);ZF.copy(o.E).applyQuaternion(r1.setFromAxisAngle(o.f,R*D));turn(o.f,ZF,s,hq);hq.premultiply(r1.setFromAxisAngle(ax,bend*lim));
 [A,B,H].forEach((j,m)=>OLD[m].copy(LQ[j]));uq.multiply(BQ[A]);fq.multiply(BQ[B]);hq.multiply(BQ[H]);LQ[A].copy(MQ[PAR[A]]).invert().multiply(uq);LQ[B].copy(uq).invert().multiply(fq);LQ[H].copy(fq).invert().multiply(hq);
 if(w<1)[A,B,H].forEach((j,m)=>LQ[j].copy(OLD[m].slerp(LQ[j],w)));refresh(A)};
