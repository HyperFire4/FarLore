/* Bare hands for the heroes who wear no gloves, on the common skeleton (centimetres, T-pose) */
import * as T3 from 'three';
import {PI,sin,cos,abs,max,min,mix,V} from '../world/palette.js';
import {TOOLS,bi,BP} from '../world/hero.js';
const {add,xf,gridG,out,cr,lin,rig,wA}=TOOLS,TAU=PI*2;
/* a hand: the palm with its knuckles and the ball of the thumb, and five fingers that are one skin over three bones each, thicker at the joints, with nails */
/* k: how broad and thick it is */
export const hand=(S,SKN,NAIL,T=1)=>{const s=S==='Left'?1:-1,W=wA(S),N=16,F=[['Index',-4.8,.34],['Middle',-7.1,.42],['Ring',-9,.34],['Pinky',-10.9,.26]],pose=(a,y,z)=>[a*s,y,z];
 /* x, half thickness, half width, how high, how far back */
 const palm=cr([[67,3.1,3.3,144.1,-7.1],[70,2.55,3.35,144.1,-7.1],[72.6,2.35,4,144,-7.2],[75.6,2.25,4.55,143.9,-7.4],[78.6,2.05,4.6,143.8,-7.6],[80.4,1.6,4.4,143.7,-7.7],[81.4,.95,4.05,143.6,-7.8]],3);
 const ring=([x,ry,rz,yc,zc])=>(ry*=T,rz*=T,Array.from({length:N},(_,j)=>{const a=j/N*TAU,c=cos(a),q=sin(a),p=v=>Math.sign(v)*abs(v)**.78,z=zc+p(q)*rz;let y=yc+p(c)*ry;
  if(c>.2)for(const[,k,h]of F)y+=h*Math.exp(-(((x-80.3)/1.5)**2)-(((z-k)/.75)**2))*1.25;
  if(c<-.2){y-=1.0*Math.exp(-(((x-74.4)/2.6)**2)-(((z+4.8)/1.9)**2))+.55*Math.exp(-(((x-74)/3)**2)-(((z+10.4)/1.6)**2))}return pose(x,y,z)}));
 const cap=(r,x)=>{const m=[0,0,0];for(const p of r)for(let e=0;e<3;e++)m[e]+=p[e]/r.length;m[0]=x*s;return r.map(p=>p.map((v,e)=>mix(m[e],v,.02)))},P=palm.map(ring);add([[out(gridG([cap(P[0],67),...P,cap(P.at(-1),81.7)],1)),SKN]],W);
 for(const f of['Thumb','Index','Middle','Ring','Pinky']){const B=[1,2,3,4].map(k=>BP[bi(S+'Hand'+f+k)]),th=f==='Thumb',n=k=>S+'Hand'+(k?f+k:''),r0={Thumb:1.3,Index:1.2,Middle:1.25,Ring:1.18,Pinky:1.02}[f]*T;
  const d=B[3].clone().sub(B[0]).normalize(),L=B.map(b=>b.clone().sub(B[0]).dot(d)),side=th?V(-.35*s,.30,1).addScaledVector(d,-V(-.35*s,.30,1).dot(d)).normalize():V(0,0,1),top=side.clone().cross(d).multiplyScalar(s>0?1:-1).normalize();if(top.y<0)top.negate();
  const at=l=>{let k=l<=L[1]?0:l<=L[2]?1:2;return B[k].clone().lerp(B[k+1],(l-L[k])/(L[k+1]-L[k]))},J=.55;
  /* along it, how thick, how wide, how much the joint stands out above */
  const R=th?[[-1.6,1.5,1.5,0],[0,1.95,1.75,0],[1.6,1.85,1.65,0],[L[1]-J,1.36,1.34,.12],[L[1],1.34,1.38,.28],[L[1]+J,1.26,1.3,.12],[(L[1]+L[2])/2,1.12,1.18,0],[L[2]-J,1.14,1.24,.06],[L[2],1.15,1.28,.16],[L[2]+J,1.08,1.26,.04],[L[3]-.9,.98,1.2,0],[L[3]-.1,.8,1,-.06],[L[3]+.45,.42,.58,-.16]]
   :[[-1.8,1.0,1.02,0],[-J,1.12,1.04,.12],[0,1.12,1.04,.22],[J,1.06,1.02,.12],[1.9,1,1,0],[L[1]-J,.98,1,.06],[L[1],1,1.05,.24],[L[1]+J,.94,.99,.06],[(L[1]+L[2])/2,.88,.93,0],[L[2]-J,.86,.93,.03],[L[2],.88,.96,.15],[L[2]+J,.82,.91,.03],[L[3]-.75,.74,.84,0],[L[3]-.05,.58,.68,-.05],[L[3]+.38,.28,.36,-.13]].map(r=>[r[0],r[1]*r0,r[2]*r0,r[3]]);
  const row=([l,a,b,h],k=1)=>Array.from({length:10},(_,j)=>{const q=j/10*TAU,c=cos(q),o=at(l);return o.addScaledVector(top,(c*a+max(0,c)*h)*k+min(0,h)).addScaledVector(side,sin(q)*b*k).toArray()});
  const w=(x,y,z)=>{const l=(x-B[0].x)*d.x+(y-B[0].y)*d.y+(z-B[0].z)*d.z;return lin(l,[[n(0),-1.2],[n(1),th?1.2:.6],[n(1),L[1]-.7],[n(2),L[1]+.7],[n(2),L[2]-.7],[n(3),L[2]+.7]])};
  add([[out(gridG([row(R[0],.03),...R.map(r=>row(r)),row(R.at(-1),.03)],1)),SKN]],w);
  /* the nail */{const u=th?1.05:.74*r0/1.1,g=new T3.SphereGeometry(1,8,5).scale(u*1.25,.22,u),m=new T3.Matrix4().makeBasis(d,top,d.clone().cross(top)).setPosition(at(L[3]-u*.75).addScaledVector(top,(th?.92:.66*r0)));g.applyMatrix4(m);add([[g,NAIL]],rig(n(3)))}}};
