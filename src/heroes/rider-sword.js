/* The sword in Vayren's hand. Grip and blade hang on a bone of their own (SWORD in world/hero.js), which rests in the scabbard.
   SW.at says where it belongs: 0 in the scabbard, 1 in his right hand, 2 half out, held to the line of the scabbard while his hand draws it or slides it home */
import * as T from 'three';
import {min,max,mix,V,sin,cos,PI} from '../world/palette.js';
import {SWORD,BONES,BP,BQ,bi,HS} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';
import {P} from '../world/state.js';
export const SW={at:0,k:[1,0,0],tip:V(0,0,0),mid:V(0,0,0),grip:V(0,0,0),dir:V(0,1,0),quick:22,shown:0};
const HI=bi('Hips'),HA=bi('RightHand'),SLANT=.6,B=V(-sin(SLANT),0,cos(SLANT)),BIG=V(1.2,1.34,1.2),ONE=V(1,1,1),GRIP=BP[HA].clone().add(V(-9,-2.6,.4));
const m=new T.Matrix4(),m2=new T.Matrix4(),H=new T.Matrix4(),q=new T.Quaternion(),ROOT=new T.Matrix4(),v=V(0,0,0);
const y=B.clone().negate(),z=V(B.z,0,-B.x),G=new T.Matrix4().makeBasis(y.clone().cross(z),y,z).setPosition(GRIP).multiply(new T.Matrix4().makeScale(BIG.x,BIG.y,BIG.z)).multiply(new T.Matrix4().makeTranslation(0,-19,0));
const IH=BQ[HA].clone().invert(),IB=new T.Matrix4().compose(BP[HI],BQ[HI],ONE).invert(),REST=new T.Matrix4().compose(BP[SWORD],BQ[SWORD],ONE).premultiply(IB);
const D=V(0,1,0).applyQuaternion(BQ[SWORD]),A=[0,1,2].map(()=>({p:V(0,0,0),q:new T.Quaternion(),s:V(1,1,1)}));REST.decompose(A[0].p,A[0].q,A[0].s);
const O2=A[0].p.clone(),U=V(0,1,0).applyQuaternion(A[0].q);
/* after his pose is known. dt: how far the places blend into each other */
export const moveSword=dt=>{H.compose(MP[HI],MQ[HI],ONE);
  m.compose(MP[HA],q.copy(MQ[HA]).multiply(IH),ONE).multiply(m2.makeTranslation(-BP[HA].x,-BP[HA].y,-BP[HA].z)).multiply(G);m.premultiply(m2.copy(H).invert()).decompose(A[1].p,A[1].q,A[1].s);
  /* along the line of the scabbard, as far as the hand has got */const g=v.set(0,19,0).applyMatrix4(m),out=max(0,min(74,g.sub(O2).dot(U)-19)),k=min(1,out/30);A[2].q.copy(A[0].q);A[2].s.set(1,1,1).lerp(BIG,k);A[2].p.copy(O2).addScaledVector(U,out+19-19*A[2].s.y);
  const E=1-Math.exp(-dt*SW.quick);let s=0;for(let i=0;i<3;i++){SW.k[i]+=((SW.at===i?1:0)-SW.k[i])*E;if(SW.at===i&&SW.k[i]>.995)SW.k[i]=1;if(SW.at!==i&&SW.k[i]<.005)SW.k[i]=0;s+=SW.k[i]}
  const b=BONES[SWORD];b.position.set(0,0,0);b.scale.set(0,0,0);let w=0;for(let i=0;i<3;i++){const k=SW.k[i]/s;if(!k)continue;b.position.addScaledVector(A[i].p,k);b.scale.addScaledVector(A[i].s,k);w+=k;w===k?b.quaternion.copy(A[i].q):b.quaternion.slerp(A[i].q,k/w)}
  SW.shown=1-SW.k[0]/s;
  /* where it is in the world */m.compose(b.position,b.quaternion,b.scale).premultiply(H).premultiply(ROOT.makeRotationY(P.a).setPosition(P.x,P.y,P.z).scale(v.setScalar(HS)));SW.grip.set(0,19,0).applyMatrix4(m);SW.tip.set(0,-60,0).applyMatrix4(m);SW.mid.set(0,2,0).applyMatrix4(m);SW.dir.copy(SW.tip).sub(SW.grip).normalize()};
/* at once, without a way there */
export const setSword=at=>{SW.at=at;SW.k=[0,1,2].map(i=>i===at?1:0)};
