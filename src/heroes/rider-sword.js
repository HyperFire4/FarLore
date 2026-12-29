/* The sword in Vayren's hands: how his fingers close round it, how he draws it, and how he puts it back.
   Grip and blade hang on a bone of their own (SWORD in world/hero.js), the scabbard on another (SCAB).
   There are two ways to hold them together. In a stroke the clip leads and the sword lies in his right hand. Between hand and scabbard the sword leads,
   along a line into the mouth of the scabbard, and both hands follow it: the right one on the grip, the left one at the scabbard, which it tilts towards the blade.
   L: 0 the sword goes where the hand goes, 1 it lies on that line. u: 1 only the tip is in the mouth, 0 all the way in. w: his hands are on it.
   All of this is laid over the finished pose, so it works while he stands, runs or falls. Centimetres in the T-pose */
import * as T from 'three';
import {min,max,mix,V,sin,cos,ss,PI} from '../world/palette.js';
import {SWORD,SCAB,BONES,BN,BP,BQ,PAR,bi,HS} from '../world/hero.js';
import {MP,MQ,LQ,AS,ARM,refresh,twist} from '../world/animation.js';
import {P,ST} from '../world/state.js';
const HI=bi('Hips'),SP=bi('Spine2'),ONE=V(1,1,1),Y=V(0,1,0),X=V(1,0,0),Qn=()=>new T.Quaternion(),arc=(a,b)=>Qn().setFromUnitVectors(a,b);
export const SW={goal:0,L:1,u:0,w:0,lw:0,c:0,two:0,rest:0,drive:null,onHome:null,shown:0,tip:V(0,0,0),mid:V(0,0,0),grip:V(0,0,0),dir:V(0,1,0),
 /* where it belongs: 0 in the scabbard, 1 in his hand. He takes it there himself */get at(){return this.goal},set at(v){this.goal=v;if(v)this.rest=0}};
/* at once, without a way there */
export const setSword=at=>{Object.assign(SW,{goal:at,L:at?0:1,u:at?1:0,w:0,lw:0,rest:0,drive:null});if(!at)SW.c=0};

/* ---- fists ---- which way each joint points, seen in the T-pose: out along the arm, up, towards the thumb */
const SLANT=.42,BEND=[.86,2.02,3.06],THUMB=[[3.3,-2.4,1.3],[3.0,-1.9,.8],[2.5,-.6,.0]].map(v=>V(...v).normalize());
const FISTS=['Left','Right'].map((S,i)=>{const s=i?-1:1,h=bi(S+'Hand'),out=[];for(const f of['Thumb','Index','Middle','Ring','Pinky']){let up=BQ[h].clone();for(let k=1;k<4;k++){const j=bi(S+'Hand'+f+k),e=bi(S+'Hand'+f+(k+1)),d=BP[e].clone().sub(BP[j]).normalize(),t=f==='Thumb'?V(s*THUMB[k-1].x,THUMB[k-1].y,THUMB[k-1].z):V(s*cos(BEND[k-1]),-sin(BEND[k-1]),0),g=arc(d,t).multiply(BQ[j]);out.push([j,up.clone().invert().multiply(g)]);up=g}}return out});
const close=(i,w)=>{if(w<.01)return;for(const[j,q]of FISTS[i])LQ[j].slerp(q,w);refresh(ARM[i][2])};
/* what is held lies slanted in the palm, under the first joints of the fingers, and points to the side of the thumb. OFF: from the wrist to its middle */
const HOLD=[1,-1].map(s=>({s,off:V(s*8.9,-3.35,.2),b:V(s*sin(SLANT),0,cos(SLANT))}));

/* ---- an arm whose hand holds something ---- g: the middle of what it holds, d: which way that points, k: where the elbow goes, w: how much */
const f=V(0,0,0),th=V(0,0,0),nn=V(0,0,0),u=V(0,0,0),t=V(0,0,0),e=V(0,0,0),m1=new T.Matrix4(),m2=new T.Matrix4(),R=Qn(),RF=Qn(),qa=Qn(),qb=Qn();
const take=(i,g,d,k,w)=>{if(w<.005)return;const[A,B,E]=ARM[i],h=HOLD[i],a=MP[A],l1=BP[B].distanceTo(BP[A]),l2=BP[E].distanceTo(BP[B]);t.copy(g).addScaledVector(k,0);R.copy(MQ[E]).multiply(qa.copy(BQ[E]).invert());
 for(let n=0;n<5;n++){t.copy(h.off).applyQuaternion(R).negate().add(g);f.copy(t).sub(a);const D=min(l1+l2-.8,max(4,f.length()));f.normalize();const c=(l1*l1+D*D-l2*l2)/(2*l1*D),s=Math.sqrt(max(0,1-c*c));e.copy(k).addScaledVector(f,-k.dot(f)).normalize();u.copy(f).multiplyScalar(c).addScaledVector(e,s);f.multiplyScalar(D).addScaledVector(u,-l1).normalize();
  /* the fist is rolled until the thing lies in one plane with the forearm, then the wrist bends */th.copy(d).addScaledVector(f,-d.dot(f)).normalize();nn.crossVectors(f,th);
  RF.setFromRotationMatrix(m1.makeBasis(f,th,nn)).multiply(qa.setFromRotationMatrix(m2.makeBasis(e.set(h.s,0,0),t.set(0,0,1),V(0,-h.s,0))).invert());const bend=max(-1.25,min(1.25,Math.atan2(d.dot(th),d.dot(f))-Math.atan2(cos(SLANT),sin(SLANT))));R.setFromAxisAngle(nn,bend).multiply(RF)}
 const old=[A,B,E].map(j=>LQ[j].clone()),now=e.copy(MP[B]).sub(a).normalize(),uq=arc(now,u).multiply(MQ[A]);LQ[A].copy(MQ[PAR[A]]).invert().multiply(uq);refresh(A);
 /* half of the roll is done by the forearm */const x0=e.copy(MP[E]).sub(MP[B]).normalize(),fq=arc(x0,f).multiply(MQ[B]).slerp(RF.multiply(BQ[B]),.6),x1=e.copy(h.s>0?X:X).multiplyScalar(h.s).applyQuaternion(qb.copy(fq).multiply(qa.copy(BQ[B]).invert()));fq.premultiply(arc(x1,f));
 LQ[B].copy(uq).invert().multiply(fq);LQ[E].copy(fq).invert().multiply(R.multiply(BQ[E]));if(w<1)[A,B,E].forEach((j,n)=>LQ[j].copy(old[n].slerp(LQ[j],w)));refresh(A)};

/* ---- the line into the scabbard ---- in the frame of his hips */
const O=BP[SWORD],D0=V(0,1,0).applyQuaternion(BQ[SWORD]),D1=V(-.52,.80,.30).normalize(),M0=BP[SCAB].clone(),TURN=arc(D0,D1),BIG=V(1.2,1.34,1.2),LONG=68;
/* where the sword is at u: which way, how large, and where its middle lies. The middle is 19 above the origin of its drawing, the guard 7 */
const line=(k,o)=>{o.q.identity().slerp(TURN,ss(0,1,k));o.d.copy(D0).applyQuaternion(o.q);o.q.multiply(BQ[SWORD]);const big=ss(0,.32,k)*(1-.55*ss(.5,1,k));o.s.copy(ONE).lerp(BIG,big);o.p.copy(M0).addScaledVector(o.d,k*LONG*o.s.y+12*o.s.y);return o};
const spot=()=>({p:V(0,0,0),q:Qn(),s:V(1,1,1),d:V(0,0,0)}),IN=spot(),HAND=spot(),NOW=spot(),HB=new T.Matrix4(),HQ=Qn(),IH=new T.Matrix4().compose(BP[HI],BQ[HI],ONE).invert(),IHQ=BQ[HI].clone().invert(),CQ=Qn(),ICQ=BQ[SP].clone().invert(),va=V(0,0,0),vb=V(0,0,0),vc=V(0,0,0),wv=V(0,0,0);
/* the sword as it lies in his right hand: the blade towards the thumb, the guard across the back of the hand */
const GQ=(()=>{const y=HOLD[1].b.clone().negate(),z=V(-y.z,0,y.x);return Qn().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))})(),E1=ARM[1][2],IE=BQ[E1].clone().invert();
const inHand=o=>{qa.copy(MQ[E1]).multiply(IE);o.q.copy(qa).multiply(GQ);o.p.copy(HOLD[1].off).applyQuaternion(qa).add(MP[E1]);o.s.copy(BIG);return o};
const POLE=[V(.75,-.45,-.5),V(-.8,-.55,-.1)];

/* ---- time ---- */
const step=dt=>{const S=SW;if(S.drive){Object.assign(S,{lw:null},S.drive);S.lw??=S.w;S.goal=S.L<.5?1:0;return}
 if(S.goal){/* out: the hand goes to the grip, draws, and swings free */if(S.L===1&&S.u<1){if(S.w<1){S.w=min(1,S.w+dt/.05)}else S.u=min(1,S.u+dt/.075);S.lw=min(1,S.lw+dt/.08)}else if(S.L>0){S.u=1;S.L=max(0,S.L-dt/.08)}else{S.w=max(0,S.w-dt/.1);S.lw=max(0,S.lw-dt/.16)}}
 else{/* home: the blade comes round, the tip finds the mouth, it slides in, and only then he lets go */if(S.L<1){S.w=1;S.u=1;S.L=min(1,S.L+dt/.42);S.lw=min(1,S.lw+dt/.26)}else if(S.u>0){S.u=max(0,S.u-dt/.36);S.lw=1;if(!S.u){S.hold=.10;S.onHome?.()}}else if(S.hold>0)S.hold-=dt;else{S.w=max(0,S.w-dt/.24);S.lw=max(0,S.lw-dt/.28)}}};
/* the layer itself. free: no clip of a stroke is playing, he walks or stands with the sword in his hand */
export const poseSword=(dt,free)=>{const S=SW;step(dt);const L=S.L,home=L===1&&S.u===0,near=ss(0,1,L);
 /* his chest turns towards the scabbard, and he glances down at it */const b=S.drive?0:near*max(S.w,S.u);if(b>.01){twist('Spine1',qa.setFromAxisAngle(Y,.24*b));for(const n of['Neck','Head'])twist(n,qa.setFromEuler(new T.Euler(.10*b,.10*b,0)))}
 HB.compose(MP[HI],MQ[HI],ONE).multiply(IH);HQ.copy(MQ[HI]).multiply(IHQ);CQ.copy(MQ[SP]).multiply(ICQ);
 /* he carries it low at his side, and behind him when he runs */S.c+=((free&&S.goal&&!S.drive&&L===0?1:0)-S.c)*(1-Math.exp(-dt*9));if(S.c>.01){const r=ss(1.5,4.5,AS.v);va.set(mix(-32,-40,r),mix(84,94,r),mix(12,-16,r)).applyMatrix4(HB);vb.set(mix(-.22,-.42,r),mix(-.52,-.28,r),mix(.82,-.86,r)).normalize().applyQuaternion(HQ);take(1,va,vb,vc.copy(POLE[1]).setZ(-.7).applyQuaternion(CQ),S.c*(1-near))}
 inHand(HAND);line(S.u,IN);IN.p.applyMatrix4(HB);IN.q.premultiply(HQ);IN.d.applyQuaternion(HQ);
 if(L===0)Object.assign(NOW,{}),NOW.p.copy(HAND.p),NOW.q.copy(HAND.q),NOW.s.copy(HAND.s);
 else{const k=near;/* round before his chest, never through it */va.set(-14,128,40).applyMatrix4(HB);NOW.p.copy(HAND.p).multiplyScalar((1-k)**2).addScaledVector(va,2*k*(1-k)).addScaledVector(IN.p,k*k);
  NOW.q.copy(HAND.q).slerp(IN.q,k);vb.set(0,-1,0).applyQuaternion(HAND.q);wv.set(-.15,.55,.85).normalize().applyQuaternion(CQ);vc.copy(vb).multiplyScalar((1-k)**2).addScaledVector(wv,2*k*(1-k)).addScaledVector(IN.d,-k*k).normalize();vb.set(0,-1,0).applyQuaternion(NOW.q);if(L<1)NOW.q.premultiply(arc(vb,vc));NOW.s.copy(HAND.s).lerp(IN.s,k);
  const w=L===1?S.w:ss(0,.3,L);vc.set(0,-1,0).applyQuaternion(NOW.q);take(1,NOW.p,vc,va.copy(POLE[1]).applyQuaternion(CQ),w);
  /* what his arm cannot reach, the sword does not reach either */if(!home){inHand(HAND);if(w<1){NOW.p.lerp(HAND.p,1-w);NOW.q.slerp(HAND.q,1-w)}else if(S.u>.5)NOW.p.lerp(HAND.p,ss(.5,1,S.u))}}
 close(1,home?S.w:1);
 /* the scabbard, and his left hand on it, or on the sword */const tilt=ss(.45,1,L),bone=BONES[SCAB];qb.copy(BQ[SCAB]);if(tilt>0){vb.copy(D0);qa.identity().slerp(TURN,ss(0,1,S.u)*tilt);qb.premultiply(qa)}va.copy(M0).applyMatrix4(HB);bone.quaternion.copy(BQ[HI]).invert().multiply(qb);LQ[SCAB].copy(bone.quaternion);vb.set(0,1,0).applyQuaternion(qb).applyQuaternion(HQ);
 if(S.lw>.01){va.addScaledVector(vb,-7.5);take(0,va,vb,vc.copy(POLE[0]).applyQuaternion(CQ),S.lw);close(0,S.lw)}
 if(S.two>.01){vb.set(0,-1,0).applyQuaternion(NOW.q);va.copy(NOW.p).addScaledVector(vb,-9.2);take(0,va,vb,vc.set(.7,-.7,.1).applyQuaternion(CQ),S.two);close(0,S.two)}
 /* the bones. The origin of the drawing lies 19 below the middle of the grip */const o=wv.set(0,19*NOW.s.y,0).applyQuaternion(NOW.q);va.copy(NOW.p).sub(o);const q=BONES[SWORD];if(home){q.position.copy(BP[SWORD]).applyMatrix4(IH);q.quaternion.copy(BQ[HI]).invert().multiply(BQ[SWORD]);q.scale.copy(ONE)}else{qa.copy(MQ[HI]).invert();q.position.copy(va).sub(MP[HI]).applyQuaternion(qa);q.quaternion.copy(qa).multiply(NOW.q);q.scale.copy(NOW.s)}LQ[SWORD].copy(q.quaternion);S.shown=home?0:1};
/* where it is in the world, once he has been put there */
const ROOT=new T.Matrix4(),m=new T.Matrix4();
export const placeSword=()=>{const b=BONES[SWORD];m.compose(b.position,b.quaternion,b.scale).premultiply(m1.compose(MP[HI],MQ[HI],ONE)).premultiply(ROOT.makeRotationY(P.a).setPosition(P.x,P.y,P.z).scale(vc.setScalar(HS)));SW.grip.set(0,19,0).applyMatrix4(m);SW.tip.set(0,-60,0).applyMatrix4(m);SW.mid.set(0,2,0).applyMatrix4(m);SW.dir.copy(SW.tip).sub(SW.grip).normalize()};
