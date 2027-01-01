/* The trident in Naia's hands. Standing she has it planted beside her, walking she lifts it a little, running her arm hangs down and it lies level, the points ahead.
   In a blow the trident leads: a track says where the grip is and which way the points look, and both arms follow it the way arms can bend (arm.js).
   When she needs both hands, to climb, swim or fly, it turns into water, and comes back when her hand is free. Centimetres in the frame of her whole figure */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,min,max,abs,mix,ss,V} from '../world/palette.js';
import {HS,BP,BQ,bi} from '../world/hero.js';
import {MP,MQ,AS,ARM,twist} from '../world/animation.js';
import {hold,memory,SLANT} from './arm.js';
import {close} from './rider-sword.js';
import {BUTT,TOP} from './trident.js';
const SP=bi('Spine2'),Qn=()=>new T.Quaternion(),D=PI/180,ICQ=BQ[SP].clone().invert(),MID=V(0,144.1,-7.1).sub(BP[SP]);
/* k: how much of it is there, held: whether it is in her hand, free: somebody else says where it is (M). drive: {keys,f,up} a track. tip, mid, butt, dir: where it is in the world */
export const TRI={k:1,held:true,free:false,drive:null,w:0,two:0,c:1,tip:V(0,0,0),mid:V(0,0,0),grip:V(0,0,0),butt:V(0,0,0),fork:V(0,0,0),dir:V(0,1,0),M:new T.Matrix4(),onForm:null};
export const CQ=Qn();
const H=[1,-1].map(s=>({off:V(s*8.9,-3.35,.2),d:V(s*sin(SLANT),0,cos(SLANT))})),q=Qn(),qb=Qn(),g=V(0,0,0),d=V(0,0,0),e=V(0,0,0),v=V(0,0,0),w=V(0,0,0),x=V(0,0,0),z=V(0,0,0),O=V(0,0,0),Y=V(0,1,0),YD=V(0,1,0),X0=V(1,0,0),eu=new T.Euler();
const MEM={carry:memory(),track:memory(),right:memory()};
/* a smooth curve through the keys of a track, [frame, ...]; it stops where a key turns back */
const out=[];export const track=(K,f)=>{let i=0;while(i<K.length-2&&f>=K[i+1][0])i++;const a=K[i],b=K[min(K.length-1,i+1)],L=max(1e-3,b[0]-a[0]),t=max(0,min(1,(f-a[0])/L)),t2=t*t,t3=t2*t;const tan=(i,j)=>{const p=K[i-1],c=K[i],n=K[i+1];if(!p||!n)return 0;const u=(c[j]-p[j])/(c[0]-p[0]),v=(n[j]-c[j])/(n[0]-c[0]);return u*v<=0?0:2*u*v/(u+v)};
 for(let j=1;j<a.length;j++)out[j-1]=a[j]*(2*t3-3*t2+1)+tan(i,j)*L*(t3-2*t2+t)+b[j]*(3*t2-2*t3)+tan(i+1<K.length?i+1:i,j)*L*(t3-t2);return out};
const grip=(i,p,o)=>{const h=ARM[i][2];q.copy(MQ[h]).multiply(qb.copy(BQ[h]).invert());p.copy(H[i].off).applyQuaternion(q).add(MP[h]);o.copy(H[i].d).applyQuaternion(q);return q};
/* a place as her chest sees it, from the middle between her shoulders */
const atChest=(o,a,b,c)=>o.set(a,b,c).add(MID).applyQuaternion(CQ).add(MP[SP]);
/* turn her chest: pitch, yaw, roll in degrees, shared by the three parts of her back */
export const turnChest=(p,y,r,k=1)=>{for(const n of['Spine','Spine1','Spine2'])twist(n,q.setFromEuler(eu.set(p*D*k/3,y*D*k/3,r*D*k/3,'YXZ')))};
const free=()=>!P.edge&&!P.climb&&!P.roll&&!P.ride&&!P.sit&&!P.sea&&!(P.swim&&P.gr)&&!P.gl&&!P.flip;
let slip=0,rev=0,rv=0,two=0,right=0,was=true;
export const poseTrident=dt=>{const t=TRI,A=t.drive,want=(A||free())&&!t.free&&t.held&&!t.keel;const k0=t.k;t.k=want?min(1,t.k+dt/.16):t.free||t.keel?1:max(0,t.k-dt/.12);if(k0<=0&&t.k>0)t.onForm?.(1);if(k0>=1&&t.k<1&&!t.free)t.onForm?.(-1);
 CQ.copy(MQ[SP]).multiply(ICQ);const e_=r=>1-Math.exp(-dt*r);t.c+=((want?1:0)-t.c)*e_(want?14:16);t.w=A?min(1,t.w+dt/(A.in??.09)):max(0,t.w-dt/.16);
 const a=MP[ARM[0][0]],h=MP[ARM[0][2]],v0=P.gr?AS.v:max(3.4,AS.v),s=ss(.15,1.2,v0),r=ss(1.9,4.2,v0),sw=max(-1,min(1,(h.z-a.z-8)/32))*s;let S=slip;
 if(t.w<1&&t.c>.01){/* planted, lifted, level */
  const up=MP[ARM[0][0]].y;v.set(a.x+15,mix(114,118,s)+2.5*sw,a.z+28+6*sw);w.set(a.x+6,up-55+3*abs(sw),a.z+mix(9,5,r)+15*sw);g.copy(v).lerp(w,r);d.set(mix(.02,.05,s),1,mix(.02,.16,s)+.05*sw).normalize();e.set(-.05,.17-.16*sw,1).normalize();if(r>0){/* over the front, never through her */const an=r;d.multiplyScalar(cos(an*PI/2)).addScaledVector(e,sin(an*PI/2)).normalize()}
  const planted=BUTT+g.y/max(.5,d.y);S=mix(mix(planted,-4,s),-16,r);hold(0,g,d,x.set(.45,-.75,-.5),CQ,t.c,MEM.carry,dt,false,900)}else MEM.carry.on=false;
 two=0;if(t.w>0&&t.last||A){if(A)t.last=A;const B=t.last,o=track(B.keys,B.f);atChest(g,o[0],o[1],o[2]);const az=o[3]*D+(B.yaw||0),el=(o[4]+(B.up||0))*D;d.set(sin(az)*cos(el),sin(el),cos(az)*cos(el));const k=ss(0,1,t.w);S=mix(S,o[5],k);two=o[6]>-60?k:0;right=o[6];/* turned round in her fist: her thumb looks to the other end */rv=o[7]>.5?1:0;if(rv)d.negate();
  hold(0,g,d,x.set(.7,-.5,-.45).applyQuaternion(CQ),CQ,k,MEM.track,dt,true,A?2600:1300)}else{MEM.track.on=false;rv=0}
 rev+=max(-dt/.11,min(dt/.11,rv-rev));
 slip=S;if(t.c>.02)close(0,min(1,t.c*1.4));
 /* where it lies now: in her fist, whatever the arm could reach */const Q=grip(0,O,YD);z.set(0,1,0).applyQuaternion(Q);const gx=z.clone();if(rev>.001){x.crossVectors(YD,z);YD.applyQuaternion(qb.setFromAxisAngle(x.normalize(),PI*ss(0,1,rev)));z.applyQuaternion(qb);gx.copy(z)}O.addScaledVector(YD,-S);
 if(two>.01){v.copy(O).addScaledVector(YD,right);hold(1,v,YD,x.set(-.7,-.6,-.35).applyQuaternion(CQ),CQ,two,MEM.right,dt,true,2600);close(1,two)}else MEM.right.on=false;
 t.px=gx};
/* where it is in the world. Called once she stands where she stands */
const R=new T.Matrix4(),m=new T.Matrix4(),R0=new T.Matrix4(),R0i=new T.Matrix4(),FR=new T.Matrix4(),p1=V(0,0,0),p2=V(0,0,0),s1=V(0,0,0),s2=V(0,0,0);
export const placeTrident=(meshes,dt=0)=>{const t=TRI;R0.makeRotationY(P.a).setPosition(P.x,P.y,P.z);/* out of her hand into the glider and back it floats, it does not jump */const mode=t.free?2:t.keel?1:0;if(mode!==t.mode){t.blend=mode<2&&t.mode<2?1:0;t.mode=mode;FR.copy(R0i).multiply(t.M)}
 if(t.keel&&!t.free)t.M.copy(t.keel);else if(!t.free&&t.px){z.crossVectors(t.px,YD).normalize();m.makeBasis(t.px,YD,z).setPosition(O);const k=max(.001,t.k);m.multiply(R.makeTranslation(0,slip*(1-k),0)).multiply(R.makeScale(mix(.3,1,k),k,mix(.3,1,k)));t.M.makeRotationY(P.a).setPosition(P.x,P.y,P.z).scale(v.setScalar(HS)).multiply(m)}
 R0i.copy(R0).invert();if(t.blend>0){t.blend=max(0,t.blend-dt/.24);const k=ss(0,1,t.blend);FR.decompose(p1,q,s1);m.copy(R0i).multiply(t.M).decompose(p2,qb,s2);m.compose(p2.lerp(p1,k),qb.slerp(q,k),s2.lerp(s1,k));t.M.copy(R0).multiply(m)}
 const M=t.M;t.tip.set(0,TOP,0).applyMatrix4(M);t.fork.set(0,40,0).applyMatrix4(M);t.grip.set(0,slip,0).applyMatrix4(M);t.butt.set(0,BUTT,0).applyMatrix4(M);t.mid.set(0,0,0).applyMatrix4(M);t.dir.copy(t.tip).sub(t.butt).normalize();const on=t.k>.02&&(t.free||!P.hide);for(const o of meshes){o.visible=on;if(on){o.matrix.copy(M);o.matrixWorldNeedsUpdate=true}}};
/* the matrix for a trident that flies or stands by itself: its points at p, looking along n */
export const freeAt=(p,n,roll=0)=>{const t=TRI;x.set(0,1,0);if(abs(n.y)>.95)x.set(1,0,0);x.cross(n).normalize();z.crossVectors(x,n).normalize();if(roll){q.setFromAxisAngle(n,roll);x.applyQuaternion(q);z.applyQuaternion(q)}t.M.makeBasis(x,n,z).scale(v.setScalar(HS)).setPosition(w.copy(p).addScaledVector(n,-TOP*HS))};
export const resetTrident=()=>{Object.assign(TRI,{k:1,held:true,free:false,drive:null,keel:null,mode:0,blend:0,w:0,c:1,last:null})};
