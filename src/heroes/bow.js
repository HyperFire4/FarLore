/* The flame bow. Press and it comes out of his hand: sparks, a spiral of fire, the bow, and an arrow on the string. Hold to draw, let go to shoot.
   It is a pose laid over whatever his legs are doing, so he can walk, run and leap while he aims. Lengths of the pose are centimetres on the
   skeleton, as seen from him: x to his left, y up, z the way he faces. Everything that flies is in metres in the world */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V,calm} from '../world/palette.js';
import {S as SCENE,R,cam} from '../world/ink.js';
import {H,WATER} from '../world/land.js';
import {A} from '../world/region.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ,LP,AS,twist,reach} from '../world/animation.js';
import {lookRound,castFar,cast} from '../world/collide.js';
import {floorY} from '../world/walk.js';
import {FOES,hitFoe} from '../world/yard.js';
import {FOLK} from '../people/crowd.js';
import * as F from './flame.js';

/* what the buttons say. The others follow later */
export const DEEDS=[{id:'bow',name:'Bow',long:'Flame Bow',cool:0}];
export const state=()=>({cool:[0,0,0],power:B.draw,on:B.down?'bow':null,able:able()});

/* form: how much of the bow is there, 0 to 1. draw: how far the string is pulled. nock: how much of the arrow is there. hold, aim: how far his body has gone into
   the pose. kick: just after a shot. rest: how long he has not used it */
const B={down:false,want:false,call:false,form:0,draw:0,nock:0,hold:0,aim:0,still:0,kick:0,back:0,at:0,str:0,rest:0,wait:0,heat:0,t:0,cam:0,shots:0};export const BOW=B;
export const RANGE=140;
const able=()=>ST.mode==='play'&&!ST.open&&!P.gl&&!P.ride&&!P.sit&&!P.edge&&!P.climb&&!P.sea&&!(P.swim&&P.gr)&&!P.hide;
const busy=()=>P.act||P.roll||P.turn;
export const press=i=>{if(i||!able())return false;B.down=true;B.rest=0;if(!B.call){B.call=true;B.t=0;ST.onCall?.()}look();return true};
/* a short press only calls the bow. Once it is there, a short press shoots a quick arrow */
export const release=i=>{if(i)return;if(B.down&&B.form>=1&&B.nock>.2)B.want=true;B.down=false};
/* put it away. at: at once */
export const stop=at=>{B.down=B.want=B.call=false;if(at){Object.assign(B,{form:0,draw:0,nock:0,hold:0,aim:0,still:0,kick:0,back:0,str:0,heat:0,cam:0})}};
export const reset=()=>{stop(true);for(const o of FLY)o.t=9;F.clearFire();for(const m of parts())m.visible=false;dot(false)};
const aiming=()=>B.call&&(B.down||B.want||B.kick>.25)&&able();
export const isAiming=()=>B.cam>.02||aiming();

/* ---- shapes ---- in the bow's own measure: y up along it, z towards the target, the grip in the middle, centimetres */
const LIMB=76,back=u=>7*sin(min(1,u*1.25)*PI)*.9-25*u*u+15*ss(.72,1,u)*(u-.72)*3.2;/* curved away from him, and back at the tips */
const limb=(s,u)=>V(0,s*(4+LIMB*u),back(u)+1);
const makeBow=()=>{const L=[];let id=0;for(const s of[1,-1]){L.push([F.bar(Array.from({length:9},(_,i)=>limb(s,i/8)),2.3,.55,16),id++,1]);
  /* rows of burning feathers like those of a wing: in the middle and spread to both sides, so that it is broad from behind too */
  for(let i=0;i<10;i++){const u=.04+i*.088,a=limb(s,u),d=limb(s,min(1,u+.05)).sub(a).normalize(),l=mix(25,31,sin(u*PI)),w=mix(5.4,3.9,u);
   for(const r of i%2?[-1,1]:[0,-.55,.55]){const x=r*(.40+.1*(i%3)),f=d.clone().multiplyScalar(1).add(V(x,0,.34-.10*abs(r))).normalize(),n=V(cos(r*1.05),0,-sin(r*1.05)).addScaledVector(f,-f.x*cos(r*1.05)).normalize(),p=k=>a.clone().addScaledVector(f,l*k).add(V(x*4*k*k,0,3.4*k*(1-k)*2));L.push([F.lick([p(0),p(.35),p(.7),p(1)],w,n),id++,0])}}
  /* the tip: one long flame that curls forwards */
  for(const r of[0,-.7,.7]){const a=limb(s,.93),p=(y,z)=>V(r*y*.16,a.y+s*y,a.z+z);L.push([F.lick([p(-6,-1),p(6,1),p(16,6),p(27,r?9:14)],4.4,V(cos(r),0,sin(r))),id++,0])}}
 /* round the grip */for(let i=0;i<6;i++){const q=i/6*PI*2,s=i%2?1:-1;L.push([F.lick([V(cos(q)*2,s*3,sin(q)*2),V(cos(q)*3.6,s*9,sin(q)*3.6),V(cos(q)*2.6,s*17,sin(q)*2.6+2)],2.6,V(cos(q),0,sin(q))),id++,0])}
 return F.shape(L)};
/* an arrow: the nock at 0, flying along z */
const ALEN=80,makeArrow=()=>{const L=[[F.bar([V(0,0,0),V(0,0,ALEN*.5),V(0,0,ALEN-6)],.75,.75,2,5),0,1]];let id=1;
 for(let i=0;i<4;i++){const q=i/4*PI,n=V(-sin(q),cos(q),0);/* the head: a broad blade of light, as a cross */if(i%2===0){const g=new T.BufferGeometry(),s=V(cos(q),sin(q),0),v=[[0,ALEN+9,0],[4.6,ALEN-7,.6],[0,ALEN-3,0],[-4.6,ALEN-7,.6]];g.setAttribute('position',new T.Float32BufferAttribute(v.flatMap(([a,z])=>[s.x*a,s.y*a,z]),3));g.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap(([,,y])=>[.5,y]),2));g.setIndex([0,1,2,0,2,3]);L.push([g,id++,1])}
  for(const s of[1,-1]){const c=V(cos(q)*s,sin(q)*s,0);if(i%2===0)L.push([F.lick([c.clone().multiplyScalar(.4).setZ(21),c.clone().multiplyScalar(3.4).setZ(12),c.clone().multiplyScalar(5.4).setZ(2),c.clone().multiplyScalar(5.6).setZ(-7)],2.7,n),id++,0])}}
 return F.shape(L)};
const MAXA=10;export const FLY=Array.from({length:MAXA},()=>({t:9,p:V(0,0,0),v:V(0,0,0),d:V(0,0,1),st:0,pow:1,foe:null,off:V(0,0,0),tail:Array.from({length:9},()=>V(0,0,0))}));let na=0;
let bow,arrows;export const parts=()=>[bow,arrows,F.fxMesh];
export const make=()=>{bow=new T.Mesh(makeBow(),F.flameM({uUp:{value:LIMB+4},uForm:{value:0}}));bow.matrixAutoUpdate=false;arrows=new T.InstancedMesh(makeArrow(),F.flameM(),MAXA+1);arrows.instanceMatrix.setUsage(T.DynamicDrawUsage);for(const m of[bow,arrows]){m.frustumCulled=false;m.visible=false}
 /* the shaders are made ready now, so that the first shot does not make the picture stutter */const s=new T.Scene(),l=parts();for(const m of l)m.visible=true;s.add(...l);try{R.compile(s,cam)}catch(e){}for(const m of l){m.visible=false;m.removeFromParent()}};

/* ---- aiming: what lies under the small mark in the middle of the picture ---- */
const eye=V(0,0,0),dir=V(0,0,1),aimP=V(0,0,0),u=V(0,0,0),v=V(0,0,0),w=V(0,0,0),chest=V(0,0,0);let told=false,seen=0,on=null;
const dot=g=>{if(g!==told)ST.onAim?.(told=g)};
const look=()=>{seen=.7;lookRound(P.x,P.y,P.z,RANGE)};
/* the first thing on a line: how far, and what it is */
const trace=(o,d,len,fat=0)=>{let best=castFar(o.x,o.y,o.z,d.x,d.y,d.z,len),foe=null,kind=best<Infinity?'wall':null;best=min(best,len);
 /* the slope of a valley is not a body, so feel along the ground */
 const st=max(.5,min(3,len/24));for(let k=st;k<best+st;k+=st){const q=min(k,best);if(H(o.x+d.x*q,o.z+d.z*q)>o.y+d.y*q){let a=q-st,b=q;for(let i=0;i<7;i++){const m=(a+b)/2;H(o.x+d.x*m,o.z+d.z*m)>o.y+d.y*m?b=m:a=m}if(b<best||!kind){best=max(0,b);kind='ground'}break}if(q>=best)break}
 if(d.y<0){const W=WATER(o.x,o.z),k=(W-o.y)/d.y;if(k>=0&&k<best){const x=o.x+d.x*k,z=o.z+d.z*k,W2=WATER(x,z);if(W2>H(x,z)+.05&&abs(W2-W)<.5){best=k;kind='water'}}}
 const body=(b,r,h)=>{const x=o.x-b.x,z=o.z-b.z,a=d.x*d.x+d.z*d.z,B2=x*d.x+z*d.z,c=x*x+z*z-r*r,q=B2*B2-a*c;if(q<0||a<1e-6)return;const k=max(0,(-B2-Math.sqrt(q))/a);if(c>0&&-B2<0||k>best)return;const y=o.y+d.y*k-b.y;return y>-.2&&y<h?k:undefined};
 if(A.id==='town'){for(const f of FOES){if(f.down)continue;const k=body(f,f.r+fat,f.h+fat);if(k!==undefined&&k<best){best=k;kind='foe';foe=f}}
  for(const f of FOLK){if(abs(f.x-o.x)>len+1||abs(f.z-o.z)>len+1)continue;const k=body(f,.42,1.9);if(k!==undefined&&k<best){best=k;kind='folk';foe=f}}}
 return kind?{d:best,kind,foe}:null};
const findAim=()=>{cam.getWorldDirection(dir);cam.getWorldPosition(eye);chest.set(P.x,P.y+1.45,P.z);/* from the eye, but only what lies beyond him */const t0=max(0,u.copy(chest).sub(eye).dot(dir)+.6);u.copy(eye).addScaledVector(dir,t0);const h=trace(u,dir,RANGE,.12);on=h;aimP.copy(u).addScaledVector(dir,h?max(h.d,2.5):RANGE*.8)};
/* called with the finished camera. While he aims it looks over his right shoulder, so that he does not stand in front of his own target */
export const view=(c,dt)=>{const a=aiming();if(!ST.FPV&&B.cam>.002&&!ST.cine){const s=ss(0,1,B.cam),sx=cos(ST.yaw),sz=-sin(ST.yaw);let d=.62*s;const o=c.position,k=cast(o.x,o.y,o.z,sx,0,sz,d+.25);if(k<Infinity)d=max(0,k-.25);o.x+=sx*d;o.z+=sz*d;o.y+=.10*s;c.updateMatrixWorld()}
 if(!a){dot(false);return}if((seen-=.016)<0)look();findAim();dot(on?.kind==='foe'||!!on&&on.kind!=='folk'&&on.d>4)};
export const zoom=()=>mix(1,.66,ss(0,1,B.cam));

/* ---- how he moves while he aims: slower, to all sides, and he always faces the target ---- */
const turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k;
export const steer=(dt,mx,mz,m)=>{if(!aiming()||busy()||!P.gr&&P.gl)return false;const top=m>.05?min(1,m)*(P.gr?3.05:max(3,P.v)):0;if(P.gr||m>.05)P.v+=(top-P.v)*min(1,dt*(P.gr?9:1.5));if(m>.05){const to=atan2(mx,mz);ST.mdir=P.v<.6?to:turn(ST.mdir,to,min(1,dt*11))}P.a=turn(P.a,ST.yaw+PI,min(1,dt*13));return true};
export const strafe=()=>aiming()&&!busy();

/* ---- the pose ---- */
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),X=V(0,0,0),Y=V(0,0,0),Z=V(0,0,0),M=new T.Matrix4(),MT=new T.Matrix4(),D=V(0,0,1),SIDE=V(1,0,0),TOP=V(0,1,0),C=V(0,0,0),GR=V(0,0,0),UPB=V(0,1,0),FW=V(0,0,1),HL=V(0,0,0),HR=V(0,0,0),STR=V(0,0,0),up=V(0,1,0),one=V(1,1,1);
const ARM=['Left','Right'].map(s=>[bi(s+'Arm'),bi(s+'ForeArm'),bi(s+'Hand')]),LEG=['Left','Right'].map(s=>[bi(s+'UpLeg'),bi(s+'Leg'),bi(s+'Foot')]),HEAD=bi('Head'),HI=bi('Hips'),FING=['Index','Middle','Ring','Pinky'];
const D2=PI/180,ident=new T.Quaternion();let ay=0,ap=0;
/* the arm s reaches for t, with its elbow towards e. k: how much */
const arm=(s,t,e,k)=>{const[a,b,c]=ARM[s];w.copy(MP[c]).lerp(t,k);reach(a,b,c,w);X.copy(MP[c]).sub(MP[a]).normalize();Y.copy(MP[b]).sub(MP[a]);Y.addScaledVector(X,-Y.dot(X));Z.copy(e).addScaledVector(X,-e.dot(X));if(Y.lengthSq()<1||Z.lengthSq()<1e-3)return;q1.setFromUnitVectors(Y.normalize(),Z.normalize());twist((s?'Right':'Left')+'Arm',q2.identity().slerp(q1,k))};
/* turn a bone so that the T-pose directions x and y point to a and b */
const face=(name,sx,a,b,k)=>{const i=bi(name);X.copy(a).multiplyScalar(sx).normalize();Y.copy(b).addScaledVector(X,-b.dot(X)).normalize();Z.crossVectors(X,Y);q1.setFromRotationMatrix(M.makeBasis(X,Y,Z)).multiply(BQ[i]);q1.multiply(q3.copy(MQ[i]).invert());twist(name,q2.identity().slerp(q1,k))};
/* bend the fingers of hand s round the axis a (in his space). b: knuckle, middle, tip in degrees */
const curl=(s,a,f,b,k)=>{const n=(s?'Right':'Left')+'Hand'+f;for(let j=0;j<3;j++)twist(n+(j+1),q1.setFromAxisAngle(a,b[j]*D2*k))};
const local=(o,p)=>{const s=sin(P.a),c=cos(P.a),x=(p.x-P.x)/HS,z=(p.z-P.z)/HS;return o.set(x*c-z*s,(p.y-P.y)/HS,x*s+z*c)};
export const toWorld=(o,p)=>{const s=sin(P.a),c=cos(P.a),x=p.x*HS,z=p.z*HS;return o.set(P.x+x*c+z*s,P.y+p.y*HS,P.z+z*c-x*s)};
/* a body part goes to its new place softly, and no slower when frames are far apart */
const ease=(k,t,r,dt)=>B[k]+=(t-B[k])*(1-Math.exp(-dt*r));

export const pose=dt=>{const here=able(),a=aiming()&&!busy()?1:0;
 /* ---- the course of things ---- */
 if(!here&&B.call)stop();B.t+=dt;B.rest=a||!B.call?0:B.rest+dt;if(B.rest>16)B.call=false;/* left alone for a while the bow burns out */
 B.form=max(0,min(1,B.form+dt*(B.call?1/.78:-1/.32)));const there=B.form>=1&&!busy();B.kick=max(0,B.kick-dt/.42);
 ease('hold',B.form>.02&&!busy()?1:0,B.call?8:7,dt);ease('aim',a&&B.form>.55?1:0,a?10:7,dt);ease('cam',a?1:0,a?7:4.5,dt);ease('still',B.aim*(P.gr&&P.v<.35&&!P.act?1:0),8,dt);
 const load=there&&(B.down||B.want)&&B.kick<.35;B.nock=max(0,min(1,B.nock+dt*(load?6:-7)));
 if(load&&B.nock>.6&&B.aim>.5)B.draw=min(1,B.draw+dt*(B.want?3.6:2.1)*(1-.45*B.draw));else if(!load)B.draw=max(0,B.draw-dt*(B.kick>0?30:5));ease('heat',B.down&&B.draw>.97?1:0,2.4,dt);
 let shoot=false;if(B.want&&B.draw>.42){shoot=true;B.want=false}else if(B.want&&(!there||!here))B.want=false;
 const h=B.hold,k=B.aim;if(h<.004){B.shown=false;return}
 /* ---- which way: from his chest to the target ---- */
 {const y=a?atan2(sin(atan2(aimP.x-P.x,aimP.z-P.z)-P.a),cos(atan2(aimP.x-P.x,aimP.z-P.z)-P.a)):0,p=a?atan2(aimP.y-P.y-1.55,hypot(aimP.x-P.x,aimP.z-P.z)):0,e=1-Math.exp(-dt*18);ay+=(max(-.9,min(.9,y))-ay)*e;ap+=(max(-1.15,min(1.2,p))-ap)*e}
 D.set(sin(ay)*cos(ap),sin(ap),cos(ay)*cos(ap));SIDE.set(cos(ay),0,-sin(ay));TOP.crossVectors(D,SIDE);
 /* ---- stance: standing still he sets his feet apart and turns his hip ---- */
 const s=B.still,yaw=-1.02*k+ay*k;if(s>.01){const f=LEG.map(L=>MP[L[2]].clone());LP[HI].y-=5.5*s;twist('Hips',q1.setFromAxisAngle(up,-.62*s));
  LEG.forEach((L,i)=>{const t=v.set(i?-9:7.5,f[i].y,i?-25:17);t.lerpVectors(f[i],t,s);const wx=toWorld(u,t).x,wz=u.z,g0=floorY(P.x,P.z,P.y,.5),g=floorY(wx,wz,P.y,.5);t.y=f[i].y+max(-22,min(22,(g-g0)/HS))*s;reach(...L,t);twist(i?'RightFoot':'LeftFoot',q1.setFromAxisAngle(up,(i?-.62:.42)*s))})}
 /* back: turned sideways, the left shoulder towards the target, bent up or down with the aim */
 const left=yaw+.62*s;SIDE.set(cos(ay),0,-sin(ay));for(const n of['Spine','Spine1','Spine2']){twist(n,q1.setFromAxisAngle(up,left/3));twist(n,q1.setFromAxisAngle(SIDE,-ap*k*.27))}
 /* the back straight, whatever the legs do */
 /* eyes on the target */
 for(const[n,e]of[['Neck',.45],['Head',1]]){v.set(0,0,1).applyQuaternion(q2.copy(MQ[HEAD]).multiply(q3.copy(BQ[HEAD]).invert()));w.set(D.x,D.y*.9,D.z).normalize();q1.setFromUnitVectors(v,w);twist(n,q2.identity().slerp(q1,e*k))}
 v.set(1,0,0).applyQuaternion(q2.copy(MQ[HEAD]).multiply(q3.copy(BQ[HEAD]).invert()));w.copy(v).setY(v.y*.4+.07).normalize();q1.setFromUnitVectors(v,w);twist('Head',q2.identity().slerp(q1,k));
 /* ---- the bow arm ---- */
 const sl=MP[ARM[0][0]],sr=MP[ARM[1][0]],L=53.5;/* the string ends up at the corner of his mouth */
 C.copy(MP[HEAD]).addScaledVector(SIDE,ST.FPV?-9:-6.2).addScaledVector(TOP,ST.FPV?-13:-1.5).addScaledVector(D,8.5);
 v.copy(C).sub(sl);const b=v.dot(D),r=v.lengthSq()-L*L,far=-b+Math.sqrt(max(0,b*b-r));/* along the line of the arrow as far as his arm reaches */
 HL.copy(C).addScaledVector(D,far);/* the way he carries it when he does not aim: low at his side, slanted */
 const run=ss(1,6,P.v),sw=sin(AS.ph*PI*2)*3*run;v.set(sl.x+mix(18,20,run),sl.y-mix(46,38,run)+sw*.4,sl.z+mix(13,12,run)+sw);
 /* and while he calls it, he holds out his open hand */const cl=(1-ss(.55,1,B.form))*(B.call?1:0);v.lerp(w.set(sl.x+15,sl.y-22,sl.z+38),cl);HL.lerpVectors(v,HL,ss(0,1,k));
 HL.addScaledVector(D,-2.5*B.kick*k);arm(0,HL,w.set(.75,-.62,-.25),h);
 FW.set(-.12,-.80,.58).lerp(D,ss(0,1,k)).normalize();UPB.set(-.17,.55,.82).lerp(w.set(-.06,1,.10),cl).lerp(w.copy(TOP).addScaledVector(SIDE,-.24),ss(0,1,k));UPB.addScaledVector(FW,-UPB.dot(FW)).normalize();
 /* hand: thumb along the bow, fingers towards the target. Open and turned upwards while the fire is small */
 X.crossVectors(UPB,FW);const palm=X.clone(),op=ss(.75,.35,B.form)*(B.call?1:0);palm.lerp(w.set(.15,-1,.1),op).normalize();face('LeftHand',1,w.copy(FW).lerp(v.set(-.1,.1,1),op),palm,h*.96);
 {/* palm holds the axis the fingers close round */const ax=v.copy(UPB).negate(),c=h*(1-op);for(const f of FING)curl(0,ax,f,[62,78,46],c);curl(0,ax,'Thumb',[8,30,34],c)}
 /* ---- the bow itself: in his palm ---- */
 const hand=MP[ARM[0][2]],kn=MP[bi('LeftHandMiddle1')];GR.copy(hand).lerp(kn,.82);X.crossVectors(UPB,FW);GR.addScaledVector(X,-2.8);
 /* ---- the string hand ---- */
 const pull=ss(0,1,B.draw),nockAt=u.copy(GR).addScaledVector(FW,-19),e0=ss(0,1,k)*(load||B.kick>.45?1:0);ease('str',e0,load?13:8,dt);if(B.kick<.45)ease('back',0,9,dt);
 STR.lerpVectors(nockAt,C,pull);
 if(B.str>.004){/* after the shot the hand flies on past his ear */const f=sin(min(1,(1-B.kick)*1.8)*PI*.5)*B.back;w.copy(nockAt).lerp(C,B.at).sub(STR).multiplyScalar(B.back).add(STR).addScaledVector(D,-8.2-15*f).addScaledVector(SIDE,-9*f).addScaledVector(TOP,3*f);arm(1,HR.copy(w),v.set(0,0,0).addScaledVector(D,-.8).addScaledVector(SIDE,-.55).addScaledVector(TOP,.42),B.str);
  Y.copy(SIDE).negate().addScaledVector(TOP,.12);face('RightHand',-1,D,w.copy(Y),B.str*.95);const ax=TOP,c=B.str*(1-f*.7);for(const g of FING)curl(1,ax,g,g==='Pinky'?[48,80,50]:[14,74,48],c);curl(1,ax,'Thumb',[4,24,20],c)}
 /* ---- into the world ---- */
 X.crossVectors(UPB,FW).normalize();const sa=sin(P.a),ca=cos(P.a);M.makeBasis(X,UPB,FW).setPosition(GR);if(ST.FPV)M.scale(v.set(.5,1,.8));MT.makeRotationY(P.a).setPosition(P.x,P.y,P.z).scale(v.setScalar(HS));bow.matrix.copy(MT).multiply(M);bow.matrixWorldNeedsUpdate=true;B.shown=true;
 if(shoot)loose(sa,ca)};

/* ---- shooting ---- */
const m1=new T.Matrix4(),zz=V(0,0,1),tip=[V(0,0,0),V(0,0,0)],mid=V(0,0,0),gw=V(0,0,0),dw=V(0,0,0),pa=V(0,0,0),pb=V(0,0,0);
const loose=()=>{const o=FLY[na++%MAXA],pow=min(1,B.draw+.02);toWorld(o.p,STR);v.copy(D);/* the pose can be a little behind the eye, the arrow is not */findAim();w.copy(aimP).sub(o.p);const far=w.length(),sp=mix(46,86,pow),t=far/sp;w.y+=.5*G*t*t;w.normalize();
 Object.assign(o,{t:0,st:0,pow,foe:null,hot:B.heat});o.v.copy(w).multiplyScalar(sp);o.d.copy(w);for(const q of o.tail)q.copy(o.p);B.kick=1;B.back=1;B.at=ss(0,1,B.draw);B.nock=0;B.shots++;B.heat=0;
 toWorld(gw,GR);F.burst(gw,14,1.8,o.d,5);F.spark(gw.x,gw.y,gw.z,0,0,0,{k:0,s:.75,d:.16,c:F.HOT,g:0,wob:0});ST.onShot?.(pow)};
const G=5.5,CH=['#ff9a2e','#e8c052'];
const land=(o,h)=>{const x=o.p.x,y=o.p.y,z=o.p.z,k=.7+.5*o.pow+.5*(o.hot||0);if(h.kind==='water'){o.t=9;for(let i=0;i<9;i++)F.spark(x,y+.1,z,(Math.random()-.5)*1.4,.8+Math.random()*1.6,(Math.random()-.5)*1.4,{k:5,s:.16+Math.random()*.16,d:.7+Math.random()*.6,c:F.STEAM,g:-1,r:1.6});return}
 F.spark(x,y,z,0,0,0,{k:0,s:1.5*k,d:.28,c:F.HOT,g:0,wob:0});F.spark(x,y,z,0,0,0,{k:4,s:.62*k,d:.32,g:0,wob:0});pb.copy(o.d).negate();F.burst(o.p,18+10*k|0,2.6*k,pb,3.2,{g:3.4});for(let i=0;i<6;i++)F.spark(x,y,z,(Math.random()-.5)*2.2*k-o.d.x*1.2,.5+Math.random()*1.8,(Math.random()-.5)*2.2*k-o.d.z*1.2,{k:3,s:.15*k,d:.3+Math.random()*.25,g:-2,r:3});
 /* nobody in the towns is ever hurt: at a person the arrow bursts into harmless sparks */
 if(h.kind==='folk'){o.t=9;return}
 o.st=1;o.t=0;o.foe=null;if(h.kind==='foe'){const l=hypot(o.v.x,o.v.z)||1;hitFoe(h.foe,1+1.6*o.pow+(o.hot||0),o.v.x/l,o.v.z/l,.55+.6*o.pow+.4*(o.hot||0));o.foe=h.foe;o.off.set(x-h.foe.x,y-h.foe.y,z-h.foe.z);o.lx=h.foe.lx;o.lz=h.foe.lz;ST.onHit?.()}
 o.p.addScaledVector(o.d,.18)};
const fly=dt=>{for(const o of FLY){if(o.t>4.5)continue;o.t+=dt;if(o.st){if(o.foe){/* it leans and falls with the straw man */const f=o.foe,q=v.copy(o.off),l=hypot(f.lx,f.lz);if(l>1e-4)q.applyAxisAngle(w.set(f.lz/l,0,-f.lx/l),l);o.p.set(f.x+q.x,f.y+q.y,f.z+q.z);}if(o.t>2.6)o.t=9;continue}
  if(o.t>2.6){F.burst(o.p,10,1.2);o.t=9;continue}
  /* the point of the arrow is ahead of its middle, and that is what hits */
  o.v.y-=G*dt;const l=o.v.length();o.d.copy(o.v).divideScalar(l);const h=trace(o.p,o.d,l*dt+.75,.12);if(h){o.p.addScaledVector(o.d,max(0,h.d-.62));land(o,h);continue}o.p.addScaledVector(o.v,dt)}};

/* ---- after the pose, when everybody stands where he is drawn ---- */
export const after=dt=>{F.first();fly(dt);const f=B.form,vis=B.shown&&f>.01&&!P.hide;bow.visible=vis&&f>.14;let any=false;
 if(vis){const U=bow.material.uniforms,pull=ss(0,1,B.draw),K=B.kick>0?sin((1-B.kick)*26)*B.kick*B.kick*.12:0;U.uForm.value=ss(.18,1,f);U.uBend.value=pull+K;U.uHeat.value=.35*pull+.8*B.heat+B.kick*.6;toWorld(gw,GR);dw.set(0,0,1).transformDirection(bow.matrix);
  /* the string, from tip to hand to tip */
  if(f>.8){const sk=ss(.8,1,f),b=pull+K;tip.forEach((o,i)=>{const s=i?-1:1,uu=.90,p=limb(s,uu);const y=abs(p.y)/(LIMB+4);p.z-=b*17*y*y;p.y*=1-b*.075*y*y;o.copy(p).applyMatrix4(bow.matrix)});if(pull>.01)toWorld(mid,STR);else mid.copy(tip[0]).lerp(tip[1],.5).addScaledVector(dw,-K*.6);const th=(ST.FPV?.0035:.0062)*sk;F.line(tip[0],mid,th,sk);F.line(mid,tip[1],th,sk)}
  if(!ST.FPV)F.spot(gw,.42+.15*pull+.15*B.heat,F.WARM,0,(.24+.12*pull+.16*B.heat)*min(1,f*2));
  /* calling it: a small flame in his palm, sparks, and two ribbons that wind themselves round the place where the bow will be */
  if(f<1&&B.call&&!calm){const g=ss(0,.22,f)*(1-ss(.35,.7,f));if(g>.02){v.copy(gw).y+=.10;F.tuft(v,.085*g,.17*g,1,1);F.tuft(v,.05*g,.11*g,1,2)}if(Math.random()<dt*70)F.spark(gw.x+(Math.random()-.5)*.14,gw.y+.04,gw.z+(Math.random()-.5)*.14,(Math.random()-.5)*.8,.7+Math.random()*1.5,(Math.random()-.5)*.8,{d:.4+Math.random()*.5,c:Math.random()<.4?F.HOT:F.WARM});
   const rise=ss(.12,.72,f),fade=1-ss(.72,1,f);if(rise>.01&&fade>.02)for(let j=0;j<2;j++)for(const s of[1,-1]){const N=15;for(let i=0;i<=N;i++){const t=i/N*rise,q=t*7.5+j*PI-ST.time*7,rad=mix(5,15,sin(t*PI)*.9+.1)*(1.15-.35*f);v.set(cos(q)*rad,s*(t*92),sin(q)*rad+back(t)*.7).applyMatrix4(bow.matrix);if(i){const ka=min(1,(rise-(i-1)/N*rise)*6)*fade,kb=min(1,(rise-t)*6)*fade;F.ribbon(pa,v,.034*sin(((i-1)/N*.9+.08)*PI)+.006,.034*sin((i/N*.9+.08)*PI)+.006,(i-1)/N,i/N,.55+.45*ka,.55+.45*kb,j+s)}pa.copy(v)}}
   if(f>.7&&Math.random()<dt*90){const q=(Math.random()*2-1);v.set(0,q*80,back(abs(q))).applyMatrix4(bow.matrix);F.spark(v.x,v.y,v.z,(Math.random()-.5)*2,Math.random()*1.5,(Math.random()-.5)*2,{})}}
  /* sparks keep rising from it, more when it is drawn */
  else if(!calm&&Math.random()<dt*(5+16*pull+26*B.heat)){const q=(Math.random()*2-1);v.set((Math.random()-.5)*6,q*84,back(abs(q))+4).applyMatrix4(bow.matrix);F.spark(v.x,v.y,v.z,(Math.random()-.5)*.6,.3+Math.random()*.8,(Math.random()-.5)*.6,{d:.5+Math.random()*.5,s:.011})}
 }
 /* the arrow on the string, and those that fly or burn where they have struck */
 let n=0;if(vis&&B.nock>.02){toWorld(mid,STR);/* it lies on his hand: from the string through the grip */const s=HS*mix(.2,1,B.nock);q1.setFromUnitVectors(zz,v.copy(gw).addScaledVector(w.set(0,1,0).transformDirection(bow.matrix),.02).sub(mid).normalize());
  /* half drawn or more it points exactly at the target */toWorld(w,u.copy(STR).add(D));q2.setFromUnitVectors(zz,w.sub(mid).normalize());q1.slerp(q2,ss(.3,.9,B.draw));arrows.setMatrixAt(n++,m1.compose(mid,q1,v.set(HS*mix(.3,1,B.nock),HS*mix(.3,1,B.nock),s)));v.set(0,0,ALEN).applyMatrix4(m1);F.spot(v,ST.FPV?.10:.14+.08*B.draw+.12*B.heat,F.HOT,0,.45*B.nock+.2*B.heat)}
 for(const o of FLY){if(o.t>4.5)continue;const end=o.st?1-ss(1.7,2.6,o.t):1;q1.setFromUnitVectors(zz,o.d);v.copy(o.p).addScaledVector(o.d,-.40);const s=HS*(o.st?1:1.25);arrows.setMatrixAt(n++,m1.compose(v,q1,w.set(s*(.35+.65*end),s*(.35+.65*end),s*end)));
  if(o.st){const a=min(1,end*1.5);if(a>.03){F.tuft(w.copy(o.p).addScaledVector(o.d,-.2).add(u.set(0,.12,0)),.12*a,.24*a,1,o.off.x);F.spot(o.p,.5,F.WARM,0,.35*a);if(!calm&&Math.random()<dt*9)F.spark(o.p.x,o.p.y+.1,o.p.z,(Math.random()-.5)*.5,.5+Math.random(),(Math.random()-.5)*.5,{d:.6})}}
  else{/* a tail of fire */const T0=o.tail;for(let i=T0.length-1;i>0;i--)T0[i].lerp(T0[i-1],1-Math.exp(-dt*62));T0[0].copy(v);for(let i=0;i<T0.length-1;i++){const a=i/(T0.length-1),b=(i+1)/(T0.length-1);F.ribbon(T0[i],T0[i+1],.105*(1-a)+.01,.105*(1-b)+.01,a,b,1-a*.55,1-b*.55,o.pow)}F.spot(o.p,.55,F.HOT,0,.6);if(!calm&&Math.random()<dt*70)F.spark(v.x,v.y,v.z,(Math.random()-.5)*1.2,(Math.random()-.5)*1.2,(Math.random()-.5)*1.2,{d:.45})}}
 arrows.count=n;arrows.visible=n>0;if(n)arrows.instanceMatrix.needsUpdate=true};
/* how much fire runs through him, for the lines on his arms */
export const glow=()=>max(ss(0,.4,B.form)*(B.call?.30:0)*(1+2*(1-B.form)),.30*B.form+.6*B.draw*ss(0,1,B.aim)+.25*B.heat,B.kick);
