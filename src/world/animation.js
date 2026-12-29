/* Character animation and coat cloth */
import * as T from 'three';
import {P,ST} from './state.js';
import {PI,sin,cos,min,max,floor,atan2,mix,ss,calm,rr,V} from './palette.js';
import {puff,ring} from './dust.js';
import {GL,AN,HS,BN,bi,BP,BQ,PAR,NM,CH,BONES,WHO} from './hero.js';

/* =============== ANIMATION ===============
   Clips give the target pose. When the state changes, the difference between the old and the new pose, and its speed, fades out on a spring,
   so nothing ever snaps. On top of that: stride length follows speed, feet follow the ground, hands follow ledges. Angles in radians, lengths in centimetres. */
const q2_=new T.Quaternion(),MV=AN.moving,NV=MV.length,TQ=BN.map(()=>new T.Quaternion()),IDENT=new T.Quaternion();
const CLIP={},read=o=>{for(const k in o){const c=o[k],s=atob(c.q),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);CLIP[k]={...c,d:c.n/c.fps,q:new Int16Array(u.buffer)}}};read(AN.clips);
/* left and right swapped, for the clips that start on one foot */
let mirror;{const pair=BN.map((n,i)=>i<NM?bi(n.startsWith('Left')?'Right'+n.slice(4):n.startsWith('Right')?'Left'+n.slice(5):n):i),W=[],R=[],q=new T.Quaternion();
 mirror=k=>{const c=CLIP[k],o=CLIP[k+'M']={...c,q:new Int16Array(c.q.length),h:c.h.map((v,i)=>i%3?v:-v),yaw:c.yaw?.map(v=>-v)};for(let f=0;f<c.n;f++){
  for(let i=0;i<NM;i++){const m=MV.indexOf(i),l=W[i]??=new T.Quaternion();if(m<0)l.copy(BONES[i].quaternion);else{const a=(f*NV+m)*4;l.set(c.q[a],c.q[a+1],c.q[a+2],c.q[a+3]).normalize()}if(PAR[i]>=0)l.premultiply(W[PAR[i]])}
  for(let i=0;i<NM;i++){const j=pair[i],r=R[i]??=new T.Quaternion();r.copy(W[j]).multiply(q.copy(BQ[j]).invert());r.set(r.x,-r.y,-r.z,r.w).multiply(BQ[i])}
  MV.forEach((i,m)=>{const a=(f*NV+m)*4;q.copy(R[i]);if(PAR[i]>=0)q.premultiply(q2_.copy(R[PAR[i]]).invert());o.q[a]=q.x*32767;o.q[a+1]=q.y*32767;o.q[a+2]=q.z*32767;o.q[a+3]=q.w*32767})}};
 for(const k of['leap','hurdle','stop','start','brake','turn'])mirror(k)}
/* the moves that only one of the characters has. WHO.kit.moves says which of them stand in for which */
export const addClips=(o,both=[])=>{read(o);both.forEach(mirror)};
/* through his own eyes a hero moves upright like the first one, or his chest would be in the picture */
const own=k=>!ST.FPV&&WHO.kit?.moves?.[k]||k;
/* little habits for when he is left standing */
let HAB=['look','shrug','stretch'];const HABITS=HAB;setTimeout(()=>fetch(import.meta.env.BASE_URL+'hero-habits.json').then(r=>r.json()).then(o=>read(o.clips)).catch(()=>{}),3000);
/* where the hips are in a clip, in centimetres. Moves that carry the body along use this */
export const clipLen=k=>CLIP[k].n;
export const hips=(k,f)=>{const c=CLIP[k];f=max(0,min(c.n-1.001,f));const a=floor(f),t=f-a,h=c.h;return[0,1,2].map(j=>mix(h[a*3+j],h[a*3+3+j],t))};
export const clipYaw=(k,f)=>{const y=CLIP[k].yaw;f=max(0,min(y.length-1.001,f));const a=floor(f);return mix(y[a],y[a+1],f-a)};
export const hipHeight=()=>hO.y;
/* one pose out of a clip, for a hero who lays his own moves over the others: a turn for each moving bone, and the place of the hips */
export const clipPose=(k,f,o,loop)=>{acc.fill(0);hp[0]=hp[1]=hp[2]=0;sample(CLIP[k],f,1,loop);for(let m=0;m<NV;m++)o.q[m].set(acc[m*4],acc[m*4+1],acc[m*4+2],acc[m*4+3]).normalize();o.h.set(...hp);return o};
BONES[bi('Head')].scale.setScalar(1.1);
/* a shorter neck than the skeleton has */
BONES[bi('Neck')].position.y-=1;BONES[bi('Head')].position.y-=3.1;
const LQ=BN.map(()=>new T.Quaternion()),MQ=BN.map(()=>new T.Quaternion()),MP=BN.map(()=>V(0,0,0)),LP=BONES.map(b=>b.position.clone()),HI=bi('Hips'),HEADI=bi('Head');BONES.forEach((b,i)=>{LQ[i].copy(b.quaternion);TQ[i].copy(b.quaternion)});
/* read a clip at frame f with a smooth curve through four frames, and add it with weight w */
const acc=new Float64Array(NV*4),hp=[0,0,0],vq=[0,0,0,0];
/* part: 1 the back and arms only, 2 everything else */
const ARMB=MV.map(i=>/Spine|Shoulder|Arm|Hand/.test(BN[i]));
const sample=(c,f,w,loop,part)=>{if(w<=.001)return;const n=c.n,at=i=>loop?((i%n)+n)%n:max(0,min(n-1,i));if(!loop)f=max(0,min(n-1,f));const a=floor(f),k=f-a,I=[at(a-1),at(a),at(a+1),at(a+2)],k2=k*k,k3=k2*k,B=[(-k3+2*k2-k)/2,(3*k3-5*k2+2)/2,(-3*k3+4*k2+k)/2,(k3-k2)/2],q=c.q,M=NV*4,A1=I[1]*M;
 for(let i=0;i<M;i+=4){if(part&&ARMB[i>>2]!==(part===1))continue;vq[0]=vq[1]=vq[2]=vq[3]=0;for(let m=0;m<4;m++){const A=I[m]*M+i;let s=0;if(m!==1)for(let j=0;j<4;j++)s+=q[A1+i+j]*q[A+j];const b=s<0?-B[m]:B[m];for(let j=0;j<4;j++)vq[j]+=q[A+j]*b}let r=0;for(let j=0;j<4;j++)r+=vq[j]*acc[i+j];const g=(r<0?-w:w)/32767;for(let j=0;j<4;j++)acc[i+j]+=vq[j]*g}
 if(part!==1)for(let j=0;j<3;j++){let v=0;for(let m=0;m<4;m++)v+=c.h[I[m]*3+j]*B[m];hp[j]+=v*w}};
/* the back in a sprint. It turns with the hips of the run, not those of the sprint, and only part of the way, so he does not rock from side to side.
   MID holds the middle pose of the run for the hips and each bone of the back */
const BACK=['Spine','Spine1','Spine2'].map(bi),QB=[bi('Hips'),...BACK],qAt=(c,i,f,o)=>{const m=MV.indexOf(i),n=c.n,a=floor(((f%n)+n)%n),k=((f%n)+n)%n-a,q=c.q,A=(a*NV+m)*4,B=((a+1)%n*NV+m)*4;o.set(q[A],q[A+1],q[A+2],q[A+3]).normalize();return o.slerp(qb.set(q[B],q[B+1],q[B+2],q[B+3]).normalize(),k)},qb=new T.Quaternion(),qr=new T.Quaternion();
const MID=QB.map(i=>{const o=qAt(CLIP.run,i,0,new T.Quaternion()).clone(),s=[0,0,0,0];for(let f=0;f<CLIP.run.n;f++){const q=qAt(CLIP.run,i,f,qr),g=q.dot(o)<0?-1:1;s[0]+=q.x*g;s[1]+=q.y*g;s[2]+=q.z*g;s[3]+=q.w*g}return o.set(...s).normalize()});
const meanY=c=>c.my??=(h=>{let s=0;for(let i=1;i<h.length;i+=3)s+=h[i];return s/(h.length/3)})(c.h);
const steadyBack=(f,w)=>{w=max(0,(w-.3)/.7);BACK.forEach((i,k)=>TQ[i].slerp(MID[k+1],.4*w));qAt(CLIP.run,QB[0],f,qr).slerp(MID[0],.55*w);TQ[BACK[0]].premultiply(qr).premultiply(qb.copy(TQ[QB[0]]).invert())};
/* jumps: takeoff, highest point, touchdown and end, in frames; then the step they start from and end in */
const JUMP={leap:[1.5,10,18.5,22,.9,.47],hurdle:[12,21,32,36,.4,.55],hop:[23,31,39.5,56,0,.3],njump:[2,7,18.5,22,.79,.74]};
/* the part of a somersault that turns in the air */
const FLIPS={nflip:[3,28],ntwist:[2,24]};
const hipY=(c,f)=>{f=max(0,min(c.n-1.001,f));const a=floor(f);return mix(c.h[a*3+1],c.h[a*3+4],f-a)};
const hipZ=(c,f)=>{f=max(0,min(c.n-1.001,f));const a=floor(f);return mix(c.h[a*3+2],c.h[a*3+5],f-a)};
const FKI=i=>{const p=PAR[i];if(p<0){MQ[i].copy(LQ[i]);MP[i].copy(LP[i])}else{MQ[i].copy(MQ[p]).multiply(LQ[i]);MP[i].copy(LP[i]).applyQuaternion(MQ[p]).add(MP[p])}};
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),q4=new T.Quaternion(),v1=V(0,0,0),v2=V(0,0,0),v3=V(0,0,0),v4=V(0,0,0),v5=V(0,0,0),v6=V(0,0,0),eu=new T.Euler();
const under=BN.map((_,i)=>{const o=[i];for(let k=i+1;k<NM;k++)if(o.includes(PAR[k]))o.push(k);return o}),refresh=i=>{for(const k of under[i])FKI(k)};
/* turn a bone by q, given in model space */
const twist=(n,q)=>{const i=bi(n),p=PAR[i];if(p<0)LQ[i].premultiply(q);else{q4.copy(MQ[p]).invert().multiply(q).multiply(MQ[p]);LQ[i].premultiply(q4)}refresh(i)};
/* bend a leg or an arm so that its end reaches a point. The end keeps its own direction */
const reach=(A,B,E,t)=>{const a=MP[A],b=MP[B],e=MP[E],l1=v1.copy(b).sub(a).length(),l2=v2.copy(e).sub(b).length();v3.copy(t).sub(a);const top=l1+l2,s0=.03*top,d0=v3.length(),d=max(Math.abs(l1-l2)+.5,d0<top-s0?d0:top-s0*Math.exp(-(d0-top+s0)/s0));v3.normalize();v1.copy(a).sub(b).divideScalar(l1);v2.copy(e).sub(b).divideScalar(l2);const now=Math.acos(max(-1,min(1,v1.dot(v2)))),want=Math.acos(max(-1,min(1,(l1*l1+l2*l2-d*d)/(2*l1*l2))));v4.crossVectors(v1,v2);if(v4.lengthSq()<1e-6)v4.set(1,0,0);v4.normalize();
 q1.setFromAxisAngle(v4,want-now);v2.multiplyScalar(l2).applyQuaternion(q1).add(b).sub(a).normalize();q2.setFromUnitVectors(v2,v3);q3.copy(MQ[E]);const ua=q2.clone().multiply(MQ[A]),ub=q2.multiply(q1).multiply(MQ[B]);LQ[A].copy(MQ[PAR[A]]).invert().multiply(ua);LQ[B].copy(ua).invert().multiply(ub);FKI(A);FKI(B);LQ[E].copy(MQ[B]).invert().multiply(q3);refresh(E)};
/* through his own eyes: hang an arm from another place, for its shoulder is not seen. t: that place, null puts it back */
const HOME=LP.map(p=>p.clone()),shift=(i,t)=>{if(t)LP[i].copy(t).sub(MP[PAR[i]]).applyQuaternion(q4.copy(MQ[PAR[i]]).invert());else if(LP[i].equals(HOME[i]))return;else LP[i].copy(HOME[i]);BONES[i].position.copy(LP[i]);refresh(i)};
/* the arms of the T-pose, bone by bone, and how far each part of the legs is bent when they dangle */
const SP2=bi('Spine2'),FLAT=BQ.map((q,i)=>PAR[i]<0?q.clone():BQ[PAR[i]].clone().invert().multiply(q)),LOOSE=[['LeftUpLeg',-.42],['LeftLeg',.75],['RightUpLeg',.05],['RightLeg',.28]];
const LEG=['Left','Right'].map(s=>[bi(s+'UpLeg'),bi(s+'Leg'),bi(s+'Foot'),bi(s+'ToeBase')]),ARM=['Left','Right'].map(s=>[bi(s+'Arm'),bi(s+'ForeArm'),bi(s+'Hand')]);
/* With his arms back his legs swing straight forwards and back, like two rails side by side.
   track: each foot keeps to its own line, under its own hip, also when he leans into a turn. straight: the knee and the toes point the way he runs */
const RAIL=9.5,track=(s,t,hx,hz,ds,dc)=>{const at=(s?-1:1)*RAIL+sin(AS.lean)*(MP[HI].y-t.y),d=(at-(t.x-hx)*dc+(t.z-hz)*ds)*.85*AS.dash;t.x+=d*dc;t.z-=d*ds};
const straight=(L,s,ds,dc)=>{const o=s?-1:1,a=MP[L[0]];v1.copy(MP[L[2]]).sub(a).normalize();v2.copy(MP[L[1]]).sub(a);v2.addScaledVector(v1,-v2.dot(v1));const bend=v2.length();v3.set(ds+o*.04*dc,0,dc-o*.04*ds);v3.addScaledVector(v1,-v3.dot(v1));const w=AS.dash*ss(1,5,bend)*ss(.1,.35,v3.length());
 if(w>.01){q2.setFromUnitVectors(v2.normalize(),v3.normalize());twist(BN[L[0]],q1.identity().slerp(q2,w))}
 v1.copy(MP[L[3]]).sub(MP[L[2]]).normalize();const l=v1.x*dc-v1.z*ds,d=(o*.03-l)*AS.dash;v2.set(v1.x+d*dc,v1.y,v1.z-d*ds).normalize();twist(BN[L[2]],q1.setFromUnitVectors(v1,v2))};

/* ---- fading the old movement into the new one ---- */
const OQ=BN.map(()=>new T.Quaternion()),PQ=BN.map(()=>new T.Quaternion()),PT=BN.map(()=>new T.Quaternion()),off=BN.map(()=>V(0,0,0)),ov=BN.map(()=>V(0,0,0)),vo=BN.map(()=>V(0,0,0)),hO=V(0,98,0),hP=V(0,98,0),hT=V(0,98,0),hOff=V(0,0,0),hV=V(0,0,0),hVo=V(0,0,0);
const log=(q,o)=>{const s=q.w<0?-1:1,l=Math.hypot(q.x,q.y,q.z);if(l<1e-7)return o.set(0,0,0);const a=2*atan2(l,q.w*s)*s/l;return o.set(q.x*a,q.y*a,q.z*a)},exp=(v,o)=>{const a=v.length();if(a<1e-7)return o.identity();const s=sin(a/2)/a;return o.set(v.x*s,v.y*s,v.z*s,cos(a/2))};
const spring=(x,v,y,dt)=>{const e=Math.exp(-y*dt);v5.copy(x).multiplyScalar(y).add(v);x.addScaledVector(v5,dt).multiplyScalar(e);v.addScaledVector(v5,-y*dt).multiplyScalar(e)};
let first=true;
const blend=dt=>{const S=AS,y=1.386/S.hl,h=max(dt,1e-3);hT.set(...hp);
 if(first){first=false;for(const i of MV){OQ[i].copy(TQ[i]);PT[i].copy(TQ[i])}hO.copy(hT);hP.copy(hT);S.jolt=0}
 if(S.jolt===1){for(const i of MV){log(exp(v1.copy(vo[i]).multiplyScalar(dt),q1).multiply(OQ[i]).multiply(q2.copy(TQ[i]).invert()),off[i]);ov[i].copy(vo[i])}hOff.copy(hO).addScaledVector(hVo,dt).sub(hT);hV.copy(hVo);S.jolt=2}
 else{if(S.jolt===2){/* now the speed of the new clip is known too */for(const i of MV){log(q1.copy(TQ[i]).multiply(q2.copy(PT[i]).invert()),v1);ov[i].addScaledVector(v1,-1/h);if(ov[i].length()>14)ov[i].setLength(14)}hV.addScaledVector(v1.copy(hT).sub(hP),-1/h);if(hV.length()>260)hV.setLength(260);S.jolt=0}
  for(const i of MV)spring(off[i],ov[i],y,dt);spring(hOff,hV,y,dt)}
 for(const i of MV){PQ[i].copy(OQ[i]);OQ[i].copy(exp(off[i],q1)).multiply(TQ[i]);if(dt>1e-4)log(q1.copy(OQ[i]).multiply(q2.copy(PQ[i]).invert()),vo[i]).multiplyScalar(1/h);PT[i].copy(TQ[i]);LQ[i].copy(OQ[i])}
 v1.copy(hO);hO.copy(hT).add(hOff);if(dt>1e-4)hVo.copy(hO).sub(v1).divideScalar(h);hP.copy(hT);LP[HI].copy(hO)};

/* ---- what he is doing ---- */
/* how the Sky Blade leans */
const SQ=new T.Quaternion();
const AS={st:'move',f:0,ph:0,it:0,v:0,pv:0,acc:0,gl:0,sm:0,sp:0,tp:0,m:0,jolt:0,hl:.1,gp:0,ap:0,bt:2,lean:0,la:0,look:0,ik:1,dip:0,dv:0,gz:0,dash:0,low:0,chg:0,sw:0,wall:0,wh:95,fy:[0,0],tilt:[0,0],tilt2:0,wing:0,loose:0,gather:0,pel:0,str:1,dir:0,hand:0,mw:0,rw:0,qw:0,mwv:0,rwv:0,qwv:0,act:null,dn:0,rest:0,next:8,last:'',lk:[{x:0,z:0,ox:0,oz:0},{x:0,z:0,ox:0,oz:0}],j0:9,z0:0,run0:0};
const go=(st,f=0,hl=.1,o)=>{Object.assign(AS,{st,f,hl,jolt:1},o)};
/* another character takes his place */
export const restart=()=>{if(AS.st!=='move')go('move',0,.2);AS.low=AS.dash=AS.sw=AS.wall=0;pace()};
let WS,RS,SS;const pace=()=>{WS=CLIP.walk.speed*HS;RS=CLIP.run.speed*HS;SS=CLIP.swim.speed*HS};pace();const wrap=a=>atan2(sin(a),cos(a));
/* c: move is how fast he wants to go, air is the time until he touches down, floor(x,z) is the height of the ground */
const animate=(dt,sp,c)=>{const S=AS,KM=(HAB=WHO.kit?.moves?.habits||HABITS,ST.FPV&&WHO.kit?{...WHO.kit.moves,sprint:null,land:null}:WHO.kit?.moves),e=(k,t,r)=>S[k]+=(t-S[k])*(1-Math.exp(-dt*r));let f=S.f;S.pv=S.v;e('v',sp,22);const v=S.v;/* once his feet are down he is quick to stand upright */e('gl',P.gl?1:0,P.gr?14:7);
 const air=!P.gr&&!P.act&&!P.edge,fr=dt*30;
 /* changes of state */
 const l=((S.ph%1)+1)%1,act=P.act;
 if(S.st!=='move'||v>.05||c.move>.05||ST.open||ST.FPV)S.rest=0;else S.rest+=dt;
 if(act){if(S.st!==act.n||S.act!==act)go(act.n,act.f,act.hl||.12,{act,m:act.m||0})}
 else if(S.act){const a=S.act;S.act=null;a.n==='climb'?go('land',22,.15,{heavy:1}):a.n==='turn'?go('move',0,.1,{ph:.8+(a.m?.5:0)}):go('move',0,a.n==='roll'&&sp>1?.13:.22,{ph:.2})}
 else if(P.edge){if(S.st!=='edge')go('edge',4,.16)}
 else if(P.swim&&P.gr){if(S.st!=='swim')go('swim',0,.2,{sm:ss(.3,1.4,sp)})}
 else if(P.gl){if(S.st!=='hang')go('hang',0,.2)}
 else if(P.swing){if(S.st!=='swing')go('swing',0,.17)}
 else if(P.flip&&air){if(S.st!=='flip'){const n=sin(ST.time*13)>0?'nflip':'ntwist';go('flip',FLIPS[n][0],.12,{fn:n})}}
 else if(P.wind>0){if(S.st!=='hop')go('hop',16,.07,{j0:9});S.gather=0}
 /* the wind leap: he crouches low while he gathers the wind, and flies up stretched out like an arrow */
 else if(P.charge>0&&P.gr&&sp<1.2&&c.move<.05){if(S.st!=='hop'||!S.gather)go('hop',10,.09,{j0:9,gather:1,dn:0})}
 else if(P.leap&&air){S.gather=0;if(S.st!=='soar'){if(P.vy>0||c.air>.6)go('soar',0,.075)}if(S.st==='soar'&&P.vy<0&&c.air<.26){const n=max(sp,c.move)>2.2?'hurdle':'hop';go(n,JUMP[own(n)][2]-c.air*30,.12,{m:0,dn:0})}}
 else if(S.gather&&!air){S.gather=0;go('move',0,.14,{ph:.3})}
 else if(air){const jump=S.st==='leap'||S.st==='hurdle'||S.st==='hop',up=P.vy>4&&(!jump||S.dn),fast=max(sp,c.move)>2.2;
  if(up||(P.airT>.07&&!jump&&S.st!=='fall')){if(fast){const n=sp>3.3&&(up||c.air<.6)?'leap':'hurdle',J=JUMP[own(n)];go(n,up?J[0]:J[1],up?.075:.14,{m:cos((l-J[4])*PI*2)<0?1:0,j0:max(9,P.vy)})}else go('hop',up?JUMP.hop[0]:JUMP.hop[1],up?.08:.15,{j0:max(9,P.vy)});S.dn=0}
  else if(jump&&P.vy<0&&c.air>.55)go('fall',0,.17);
  else if(S.st==='fall'&&c.air<.3&&P.airT>.12){const n=fast?'hurdle':'hop';go(n,JUMP[own(n)][2]-c.air*30,.11,{m:sin(ST.time*7)>0?1:0,dn:0})}}
 else if(JUMP[S.st]&&!S.dn){const I=P.imp||0;S.dn=1;if(I>5&&!P.swim)ring(P.x,P.y,P.z,ss(6,20,I),sin(P.a)*sp,cos(P.a)*sp);if(sp>2.2||c.move>2.2){if(S.st==='hop')go('move',0,.12,{ph:.3});S.dv-=min(4.5,I*.24)}else if(I>13||S.st!=='hop')go('land',12,.09,{heavy:I>13?1:0,skip:0});else S.dv-=min(2.6,I*.2)}
 else if(S.st==='fall'||S.st==='flip'||S.st==='soar')sp>2.2||c.move>2.2?go('move',0,.12,{ph:.3}):go('land',12,.09,{heavy:1});
 else if(JUMP[S.st]){const J=JUMP[own(S.st)];if(S.st==='hop'?f>=55||(f>43&&sp>.6):f>=J[3]||sp<1.5)go('move',0,S.st==='hop'?.16:.1,{ph:J[5]+(S.m?.5:0)})}
 else if(S.st==='land'){if(S.heavy&&KM?.land){if(S.f===12)S.f=3;if(f>9&&c.move>.05||f>=57)go('move',0,f>50?.25:.16)}else if(S.heavy?(f>25&&sp>.7):(f>14&&sp>.5))go('move',0,.13,{ph:.3});else if(f>=CLIP.land.n-1)go('move',0,.2)}
 else if(S.st==='edge'||S.st==='swim'||S.st==='hang'||S.st==='swing')go('move',0,.16,{ph:.3});
 else if(S.st==='start'){if(c.move<.05)go('move',0,.16);else if(c.move>2.4)go('move',0,.12,{ph:CLIP.start.to+(S.m?.5:0)});else if(f>=CLIP.start.n-1.05)go('move',0,.06,{ph:CLIP.start.to+(S.m?.5:0)})}
 else if(S.st==='stop'||S.st==='brake'){if(c.move>.05)go('move',0,.11,{ph:S.m?.45:.95});else if(f>=CLIP[S.st].n-1.05)go('move',0,.26)}
 else if(HAB.includes(S.st)){if(c.move>.05||v>.05||f>=CLIP[S.st].n-1.05)go('move',0,c.move>.05?.13:.3)}
 else if(c.move<.05&&sp>.55&&!c.back&&!c.side)sp>3.2?go('brake',1,.09,{m:cos((l-.78)*PI*2)<0?1:0,z0:c.left}):go('stop',0,sp>2.4?.11:.08,{m:l>.58||l<.1?1:0,z0:c.left});
 else if(c.move>.05&&c.move<2.4&&sp<.5&&S.mvd<.12&&!c.back&&!c.side)go('start',0,.1,{z0:0,m:0});
 else if(S.rest>S.next){const h=HAB.filter(n=>CLIP[n]&&n!==S.last);S.rest=0;S.next=rr(9,17);if(h.length&&!calm){const n=h[floor(rr(0,h.length-.001))];S.last=n;go(n,0,.3)}}
 /* the target pose */
 acc.fill(0);hp[0]=hp[1]=hp[2]=0;f=S.f;let stride=1,leg=1;const st=S.st,C=st==='hang'&&!WHO.kit?.wings?CLIP.surf:CLIP[own(st)+(S.m?'M':'')]||CLIP[own(st)]||CLIP.fall;S.mvd=ss(.05,.8,v);{const T3=[['mw',S.mvd],['rw',ss(1.9,3.3,v)],['qw',ss(4.8,8.4,v)]];if(st!=='move'||S.jolt===1)for(const[k,t]of T3){S[k]=t;S[k+'v']=0}else for(const[k,t]of T3){const y=17,a=S[k]-t,b=S[k+'v']+a*y,x=Math.exp(-y*dt);S[k]=t+(a+b*dt)*x;S[k+'v']=(S[k+'v']-b*y*dt)*x}}const mv=max(0,min(1,S.mw)),rn=max(0,min(1,S.rw)),qn=max(0,min(1,S.qw));
 if(act){S.f=act.f;sample(C,S.f,1,act.loop);hp[0]-=act.x||0;hp[2]-=act.z||0;hp[1]-=act.y||0;leg=act.leg??1}
 else if(st==='move'){/* one step length for the mix of walk, run and sprint, then as many steps as the speed needs */
  const W=CLIP.walk,Q=CLIP.run,Z=CLIP[own('sprint')],I=CLIP[own('idle')],Y=KM?.sneak&&CLIP[KM.sneak],y=Y?S.low:0,L=mix(mix(WS*W.d,mix(RS*Q.d,Z.speed*HS*Z.d,qn),rn),Y?Y.speed*HS*Y.d:0,y),n=mix(mix(1/W.d,mix(1/Q.d,1/Z.d,qn),rn),Y?1/Y.d:0,y),x=max(.3,v/(L*n));stride=mix(1,max(.75,min(1.28,x**(.5+.2*qn))),mv);S.ph+=dt*max(v,.3*L*n)/(L*stride)*(c.back?-1:1);S.it+=dt;const g=1-y;sample(I,S.it*I.fps,(1-mv)*g,1);sample(W,S.ph*W.n,mv*(1-rn)*g,1);sample(Q,S.ph*Q.n,mv*rn*(1-qn)*g,1);if(y>.001){const O=CLIP[KM.crouch];sample(O,S.it*O.fps,(1-mv)*y,1);sample(Y,S.ph*Y.n,mv*y,1)}
  if(KM?.sprint)sample(Z,S.ph*Z.n,mv*rn*qn*g,1);else{/* the sprint clip rolls the shoulders and folds the arms across the chest, so back and arms keep the swing of the run */sample(Z,S.ph*Z.n,mv*rn*qn,1,2);sample(Q,S.ph*Q.n,mv*rn*qn,1,1)}leg=mix(1,.55,rn);const j=max(0,(qn-.3)/.7)*rn*mv;hp[0]*=1-.65*j;hp[1]+=(meanY(Z)-hp[1])*.3*j}
 else if(st==='start'){S.z0+=sp*dt/HS;let g=f;while(g<C.n-1&&hipZ(C,g)-C.h[2]<S.z0*.92)g+=.25;S.f=max(f+fr*.7,min(g,f+fr*2.4));sample(C,S.f,1);hp[2]=0}
 else if(st==='stop'||st==='brake'){const t=1-min(1,c.left/max(.02,S.z0)),e=st==='brake'?21:C.n-1,a=st==='brake'?hipZ(C,1):0,Z=mix(a,hipZ(C,e),t);let g=f;while(g<e&&hipZ(C,g)<Z)g+=.25;S.f=max(f+fr*(st==='brake'?.7:.85),min(g,f+fr*2.2));sample(C,S.f,1);hp[2]=0}
 else if(JUMP[st]){const J=JUMP[st];if(S.gather&&P.charge>0)S.f=min(14.5,f+fr*.9);else if(P.wind>0)S.f=max(f,min(f+fr*2.4,mix(22.5,16,min(1,P.wind/.14))));
  else if(air){const g=P.vy>0?mix(J[1],J[0],min(1,P.vy/S.j0)):max(J[1],J[2]-c.air*30);S.f=max(f-fr,min(max(g,P.vy>0?J[0]:0),f+fr*2.4))}else S.f=f+fr*(st==='hop'?1.25:1.35);
  sample(C,S.f,1);/* the game lifts him, so take the height of the jump out of the clip */
  if(S.f>J[0]&&S.f<J[2]){const a=hipY(C,J[0]),b=hipY(C,J[2]);hp[1]=mix(a,b,(S.f-J[0])/(J[2]-J[0]))}hp[2]=0;leg=air?0:st==='hop'?1:.6}
 else if(st==='fall'){S.f+=dt*CLIP.fall.fps;sample(CLIP.fall,S.f,1,1);hp[1]=98;leg=0}
 else if(st==='swing'){e('wall',WHO.kit?.wall?.on&&P.swing?1:0,13);/* down the arc he hangs long, up the arc he kicks his legs forward */const k=S.kick=P.swing?P.swing.kick:S.kick||0;S.f+=dt;sample(CLIP.nrope,mix(8,38,ST.FPV?0:k)+sin(S.f*2.6)*1.4,1-S.wall);hp[0]=hp[2]=0;hp[1]=0;if(S.wall>.01){/* on a wall he runs */const Z=CLIP[own('sprint')];S.ph+=dt*max(1.3,min(2.2,P.swing?Math.hypot(P.v,P.vy)/(Z.speed*HS*Z.d):1.6));sample(Z,S.ph*Z.n,S.wall,1);hp[0]=hp[2]=0}hp[1]+=98*(1-S.wall);S.wh=hp[1];leg=0}
 else if(st==='flip'){/* and be done before he lands */const left=FLIPS[S.fn][1]-S.f;S.f+=dt*30*max(1.15,min(2.2,left/30/max(.05,c.air-.12)));if(S.f>=FLIPS[S.fn][1])P.flip=0;sample(CLIP[S.fn],S.f,1);hp[0]=hp[2]=0;hp[1]=96;leg=0}
 else if(st==='soar'){S.f+=dt*CLIP.hang.fps;sample(CLIP.hang,S.f,1,1);hp[0]=hp[2]=0;hp[1]=100;leg=0}
 else if(st==='hang'){S.f+=dt*C.fps;sample(C,S.f,1,1);if(WHO.kit?.wings){hp[1]=101;hp[2]=0}leg=0}
 else if(st==='land'&&S.heavy&&KM?.land){S.f+=fr*(f>14?1.5:1.05);sample(C,S.f,1);hp[2]*=.3}
 else if(st==='land'){if(!S.heavy&&!S.skip&&f>14.6){S.f=29;S.skip=1;S.hl=.15;S.jolt=1}S.f+=fr*(S.heavy?1.15:1.05);sample(CLIP.land,S.f,1)}
 else if(st==='swim'){e('sm',ss(.3,1.4,sp),4);S.tp+=dt*CLIP.tread.fps*(1+.25*S.sm);S.sp+=dt*CLIP.swim.fps*max(.9,min(2.1,(v/SS)**.5));const h=hp;sample(CLIP.tread,S.tp,1-S.sm,1);sample(CLIP.swim,S.sp,S.sm,1);h[1]+=mix(-12,27,S.sm);h[2]=mix(-4,0,S.sm);leg=0}
 else if(st==='edge'){S.f+=dt*CLIP.edge.fps;if(S.f>C.n-1)S.f-=C.n-1-C.loop;sample(C,S.f,1);hp[1]+=100-155;hp[2]=mix(C.h[2]-60,0,ss(0,20,S.f))*.5;leg=0}
 else if(HAB.includes(st)){S.f+=dt*C.fps;sample(C,S.f,1);hp[0]*=.8}
 for(let m=0;m<NV;m++)TQ[MV[m]].set(acc[m*4],acc[m*4+1],acc[m*4+2],acc[m*4+3]).normalize();
 if(st==='move'&&!KM?.sprint&&mv>.99&&rn>.99&&qn>.01)steadyBack(S.ph*CLIP.run.n,qn);
 blend(dt);
 /* the whole body: lean into turns, with speeding up and with braking, and into the glide */
 const tr=wrap(P.a-S.la)/max(dt,.001);S.la=P.a;const gnd=P.gr&&!P.swim&&!act?1:0;e('lean',max(-.2-.1*qn,min(.2+.1*qn,-tr*(.04+.015*qn)))*rn*gnd,7);e('look',max(-.5,min(.5,tr*.09))*gnd,6);e('acc',max(-.17,min(.15+.09*ss(4,7,c.move),(v-S.pv)/max(dt,.001)*.0075))*gnd,9);
 S.dv+=(-S.dip*170-S.dv*22)*min(dt,.03);S.dip+=S.dv*min(dt,.03);
 e('gp',ss(9,21,v),3);const FL=WHO.kit?.wings;/* on wings he lies on the air, on the Sky Blade he stands: nose down when he is fast, up when he brakes */const pit=S.gl*(FL?FL.pitch():-.10+.24*S.gp+(calm?0:sin(ST.time*1.7)*.02))+S.acc*(FL?1:1-S.gl*.6);q1.setFromEuler(eu.set(pit,0,S.lean+S.gl*ST.turnV*(FL?.62:.52),FL?'ZXY':'XYZ'));if(!FL)SQ.copy(q1);LQ[HI].premultiply(q1);LP[HI].y+=mix(0,(FL?101:LP[HI].y+9+(calm?0:sin(ST.time*2.3)*1.5))-LP[HI].y,S.gl);LP[HI].x+=(S.lean*-60);
 /* the assassin: hangs along his ropes, holds his arms straight back in a sprint, and sneaks */
 const K=WHO.kit,low=K?K.low(c):0,dash=K&&KM.sprint&&st==='move'?qn*rn*gnd:0;e('dash',dash,8);e('low',low*gnd,7);e('sw',P.swing&&!act&&!P.edge?1:0,P.gr?22:9);if(K)S.wall=min(S.sw*1.6,S.wall);
 if(S.sw>.01&&K){const t=K.tilt(P);LQ[HI].premultiply(q1.identity().slerp(q2.setFromUnitVectors(v1.set(0,1,0),t),S.sw*(1-S.wall)))}
 if(S.wall>.01&&K){q1.identity().slerp(K.wallPose(q2,v1,S.wh),S.wall);LQ[HI].premultiply(q1);LP[HI].addScaledVector(v1,S.wall)}
 /* legs that go another way than the body faces */
 e('dir',c.side||0,9);if(Math.abs(S.dir)>.02)LQ[HI].premultiply(q1.setFromAxisAngle(v1.set(0,1,0),S.dir));
 /* the leap: he screws himself up into the sky, along the way he flies, and hangs upright again at the top */
 const lp=st==='soar'&&P.leap;e('tilt2',lp?(P.vy>0?.85*atan2(sp,max(P.vy,9)):.1*min(1,sp/8)):0,lp?6:10);if(Math.abs(S.tilt2)>.01||lp){if(lp&&!ST.FPV&&!calm){const u=min(1,lp.t/max(.45,min(1.5,lp.up*.85))),N=lp.k>.55?2:1;LQ[HI].premultiply(q1.setFromAxisAngle(v1.set(0,1,0),PI*2*N*(1-(1-u)**2.4)))}LQ[HI].premultiply(q1.setFromAxisAngle(v1.set(1,0,0),S.tilt2))}
 for(let i=0;i<NM;i++)FKI(i);
 if(Math.abs(S.dir)>.02)twist('Spine',q1.setFromAxisAngle(v1.set(0,1,0),-S.dir));
 e('ap',air&&!P.gl&&P.wind<=0?(P.vy>0?-.13*min(1,P.vy/7):.17*min(1,-P.vy/8)):0,9);const curl=S.ap-max(-.2,min(.05,S.dip))*1.5+(st==='move'?.12*qn*rn*gnd:0);if(Math.abs(curl)>.004)for(const n of['Spine','Spine1'])twist(n,q1.setFromAxisAngle(v1.set(1,0,0),curl*.5));
 /* eyes on the road: the head stays level and steady while the shoulders work */
 e('gz',(st==='move'?mv*mix(.35,.8,rn):JUMP[st]?.6:0)*(1-S.gl),8);if(S.gz>.02&&!(KM&&S.low>.5)){v6.set(0,0,1).applyQuaternion(q2.copy(MQ[HEADI]).multiply(q3.copy(BQ[HEADI]).invert()));const a=Math.asin(max(-1,min(1,v6.y)))-(JUMP[st]&&P.vy<0?-.16:-.04),b=atan2(v6.x,v6.z);for(const[n,k]of[['Neck',.4],['Head',.6]]){twist(n,q1.setFromAxisAngle(v1.set(1,0,0),a*k*S.gz));twist(n,q1.setFromAxisAngle(v1.set(0,1,0),-b*k*S.gz))}}
 if(FL&&S.gl>.02)for(const n of['Neck','Head'])twist(n,q1.setFromEuler(eu.set(-FL.neck(S.gl),0,0)));
 /* gathering the wind: arms low and wide. After the top of a leap they are spread like wings */
 e('chg',P.charge>.12&&P.gr&&!P.swim?1:0,P.charge>0?8:15);if(S.chg>.01)ARM.forEach((A,s)=>{v6.copy(MP[A[0]]);v6.x+=(s?-1:1)*30;v6.y-=36;v6.z-=26;v6.lerp(MP[A[2]],1-S.chg*.8);reach(...A,v6)});
 e('wing',lp?1-ss(3,13,P.vy):0,lp?7:11);e('loose',lp?1:0,lp?9:11);if(S.loose>.01){const w=S.wing,b=sin(ST.time*3.1)*.035;if(w>.02){q3.copy(MQ[SP2]).multiply(q2.copy(BQ[SP2]).invert());ARM.forEach((A,s)=>{const o=s?-1:1;q1.copy(MQ[PAR[A[0]]]).invert().multiply(q2.copy(q3).multiply(q4.setFromEuler(eu.set(-.25,o*.26,o*(.2+b),'YZX'))).multiply(BQ[A[0]]));LQ[A[0]].slerp(q1,w);for(const i of under[A[0]])if(i!==A[0])LQ[i].slerp(FLAT[i],w*.86);refresh(A[0])});
   q1.setFromAxisAngle(v1.set(1,0,0),.36*w);for(const n of['Neck','Head'])twist(n,q1)}
  /* his legs hang loosely, not side by side like those of a tin soldier */
  const k=(.25+.75*w)*S.loose;for(const[n,a]of LOOSE)twist(n,q1.setFromAxisAngle(v1.set(1,0,0),a*k))}
 if(S.dash>.02)ARM.forEach((A,s)=>{const k=s?-1:1,b=sin(S.ph*PI*4+s*PI)*3;v6.set(k*(24+b*.3),MP[A[0]].y-20+b,MP[A[0]].z-54);v6.lerp(MP[A[2]],1-S.dash*.85);reach(...A,v6)})
 if(Math.abs(S.look)>.01)for(const n of['Neck','Head'])twist(n,q1.setFromAxisAngle(v1.set(0,1,0),S.look*.5));
 /* feet: longer steps at speed, and each foot on its own bit of ground */
 e('str',stride,10);e('ik',leg,leg?12:18);const sa=sin(P.a),ca=cos(P.a),w=S.ik,ds=sin(S.dir),dc=cos(S.dir);let lo=0;const T_=[];
 LEG.forEach((L,s)=>{const a=MP[L[2]],t=MP[L[3]],H=(p,k)=>{const x=p.x*HS,z=p.z*HS,h=c.floor(P.x+x*ca+z*sa,P.z-x*sa+z*ca)-P.y;return h<-.6||h>.8?k:h};let h0=0,h1=0;if(w>.02&&(gnd||act&&leg)){h0=H(a,0);h1=H(t,h0)}const h=max(h0,h1-.04),k=1-Math.exp(-dt*(mv>.5?16:11));S.fy[s]+=(h-S.fy[s])*k;const sl=Math.abs(h1-h0)<.12?atan2(h1-h0,.12):0;S.tilt[s]+=(max(-.5,min(.5,sl))-S.tilt[s])*k;T_.push(v6.clone().copy(a));lo=min(lo,S.fy[s]);
  /* a foot that is down stays where it is, until it is lifted */
  const K=S.lk[s],wx=P.x+(t.x*ca+t.z*sa)*HS,wz=P.z+(t.z*ca-t.x*sa)*HS;if(gnd&&w>.3&&t.y<4.5&&(st==='stop'||st==='brake'||st==='start'||st==='land'||st==='hop'||st==='move'||HAB.includes(st))){if(!K.on){K.on=1;if(qn>.35&&st==='move'){const r=sin(ST.time*91);for(const j of[0,1])puff(P.x+(t.x*ca+t.z*sa)*HS-sa*.34+r*.06*j,P.y+.03,P.z+(t.z*ca-t.x*sa)*HS-ca*.34,-sa*(.7+j*.9)+ca*r*.5,.5+.35*j,-ca*(.7+j*.9)-sa*r*.5,.055+.025*j,.34)}K.x=wx+K.ox;K.z=wz+K.oz}K.ox=K.x-wx;K.oz=K.z-wz;const l=Math.hypot(K.ox,K.oz),m=st==='move'?mix(.13,.10,rn):.2;if(l>1.5)K.ox=K.oz=K.on=0;else if(l>m){K.ox*=m/l;K.oz*=m/l;K.x=wx+K.ox;K.z=wz+K.oz}}else{K.on=0;const q=Math.exp(-dt*9);K.ox*=q;K.oz*=q}});
 if(!act)S.pel+=(max(lo,min(...S.fy))-S.pel)*(1-Math.exp(-dt*12));else S.pel*=1-min(1,dt*8);
 const hx=MP[HI].x,hz=MP[HI].z,push=S.str-1,squat=st==='move'?S.chg*.15:0,dn=(S.pel*w+S.dip-squat)/HS;if(w>.02||Math.abs(S.dip)>.002||squat>.002){LP[HI].y+=dn-Math.abs(push)*3*w;for(let i=0;i<NM;i++)FKI(i);
  LEG.forEach((L,s)=>{const t=T_[s],al=(t.x-hx)*ds+(t.z-hz)*dc;t.x+=al*push*ds;t.z+=al*push*dc;{const K=S.lk[s];const kw=st==='move'?max(w,rn*gnd):w;t.x+=(K.ox*ca-K.oz*sa)*kw/HS;t.z+=(K.ox*sa+K.oz*ca)*kw/HS}if(S.dash>.02)track(s,t,hx,hz,ds,dc);t.y+=S.fy[s]*w/HS;reach(L[0],L[1],L[2],t);if(S.dash>.02)straight(L,s,ds,dc);const g=S.tilt[s]*w*(1-ss(12,26,t.y-S.fy[s]/HS));if(Math.abs(g)>.01)twist(BN[L[2]],q1.setFromAxisAngle(v1.set(1,0,0),-g))})}
 /* arms along the wings */
 if(FL&&S.gl>.02){/* each part is turned out of the T-pose, as his chest sees it, so elbows and guns always lie the same way */
  q3.copy(BQ[bi('Spine2')]).invert().premultiply(MQ[bi('Spine2')]);ARM.forEach((A,s)=>{for(const[k,i]of A.entries()){FL.arm(s,k,v6);q1.setFromUnitVectors(v5.set(s?-1:1,0,0),v6).premultiply(q3).multiply(BQ[i]);q2.copy(MQ[PAR[i]]).invert().multiply(q1);LQ[i].slerp(q2,S.gl);FKI(i)}refresh(A[2])})}
 /* hands on the ledge */
 const E=P.edge;e('hand',E&&S.f>9?1:0,E?9:16);if(E)S.E=E;if(S.hand>.02&&S.E){const E2=S.E;ARM.forEach((A,s)=>{const x=(s?-.2:.2),wx=E2.x+E2.nx*.07+E2.nz*x-P.x,wz=E2.z+E2.nz*.07-E2.nx*x-P.z;v6.set((wx*ca-wz*sa)/HS,(E2.top+.045-P.y)/HS,(wx*sa+wz*ca)/HS);v6.lerp(MP[A[2]],1-S.hand);reach(...A,v6)})}
 if(S.sw>.02&&K)ARM.forEach((A,s)=>{const h=K.hand(s,MP[A[0]],v6);if(!h)return;v6.lerp(MP[A[2]],1-S.sw*h);reach(...A,v6)});
 /* a pose laid over the finished one */K?.pose?.(dt);
 cloth(dt,tr);
 for(let i=0;i<BONES.length;i++){BONES[i].quaternion.copy(LQ[i])}BONES[HI].position.copy(LP[HI]);
 /* the Sky Blade lies under his soles, and leans with him */
 if(!WHO.kit?.wings){if(S.gl>.02){const l=MP[LEG[0][2]],r=MP[LEG[1][2]];GL.quaternion.copy(SQ);v6.set(0,-9,-4).applyQuaternion(SQ);GL.position.set(((l.x+r.x)/2+v6.x)*HS,(min(l.y,r.y)*.5+(l.y+r.y)*.25+v6.y)*HS,((l.z+r.z)/2+v6.z)*HS)}}
 S.bt-=dt;if(S.bt<0)S.bt=calm?3:rr(2,5.5);const sh=S.bt<.13?1:0;if(WHO.faceM.map!==WHO.FT[sh])WHO.faceM.map=WHO.FT[sh]};
/* =============== CLOTH: coat tails ===============
   Each tail hangs from the hips and knows where it wants to be: down when he stands, swept back when he runs, lifted when he falls.
   It follows that place on a spring that never swings past it, so the coat flows but does not flap. */
const pushOut=(p,a,b,r)=>{v2.copy(b).sub(a);const t=min(1,max(0,v3.copy(p).sub(a).dot(v2)/v2.lengthSq()));v2.multiplyScalar(t).add(a);v3.copy(p).sub(v2);const d=v3.length();if(d<r&&d>.01)p.addScaledVector(v3,(r-d)/d)};
let surfs=0;const LEGS=['Left','Right'].map(s=>[bi(s+'UpLeg'),bi(s+'Leg'),bi(s+'Foot')]),CS={k:1,tr:0,vy:0},cd=V(0,0,0),Rc=new T.Quaternion(),Rs=new T.Quaternion();
const clear=(p,r)=>{for(const L of LEGS){pushOut(p,MP[L[0]],MP[L[1]],r);pushOut(p,MP[L[1]],MP[L[2]],r-1.5)}};
const cloth=(dt,tr)=>{const S=AS,A=CH[0].anchor;surfs=WHO.kit?.wings?0:S.gl;const ez=(k,t,r)=>CS[k]+=(t-CS[k])*(1-Math.exp(-dt*r)),v=S.v*(P.gr||P.airT<2?1:0),run=ss(.6,4.6,v)*(1-S.gl),fast=ss(4.8,9,v)*(1-S.gl);
 ez('k',S.act||P.edge||P.swim||P.gl?1:.3,8);ez('tr',max(-.45,min(.45,-tr*.05))*(1-S.gl),5);ez('vy',P.gr||P.gl||P.act?0:P.vy,7);
 Rs.copy(MQ[A]).multiply(q2.copy(BQ[A]).invert());Rc.identity().slerp(Rs,CS.k);const lift=ss(1,12,-CS.vy)*.55,w=S.st==='hang'||P.swim?8:mix(11,8.5,run),E=Math.exp(-w*dt),t=calm?0:ST.time;
 CH.forEach((c,ci)=>{const side=c.pts[0].x>0?1:-1,front=ci===0||ci===2;c.x??=c.pts.map(()=>V(0,0,0));c.v??=c.pts.map(()=>V(0,0,0));const root=v1.copy(c.pts[0]).sub(BP[A]).applyQuaternion(Rs).add(MP[A]);c.x[0].copy(root);let px=c.x[0].x,py=c.x[0].y,pz=c.x[0].z;
  for(let k=1;k<c.pts.length;k++){const L=c.len[k-1],x=c.x[k],u=c.v[k],back=(run*.40+fast*.24+S.acc*1.2)*(k===1?.85:1.2)+(run*.018+fast*.022)*sin(t*6.5-k*1.3+ci*1.7);
   cd.copy(c.pts[k]).sub(c.pts[k-1]).divideScalar(L);if(front)cd.applyAxisAngle(v3.set(0,1,0),side*run*.5);cd.applyAxisAngle(v3.set(1,0,0),back);cd.applyAxisAngle(v3.set(0,1,0),CS.tr*k*.8);cd.x+=side*lift*.7;cd.z-=lift*.45;cd.y+=lift*.5;cd.normalize().applyQuaternion(Rc);if(surfs>.01){/* the wind of his flight */cd.z-=surfs*(.75+.6*S.gp);cd.y+=surfs*(.12*sin(t*7-k*1.4+ci*1.9)+.1);cd.normalize()}
   v4.set(px,py,pz).addScaledVector(cd,L);clear(v4,13.5);
   if(!c.on)x.copy(v4);else{/* critically damped: it can never swing past its place */v5.copy(x).sub(v4);v6.copy(u).addScaledVector(v5,w);x.copy(v5).addScaledVector(v6,dt).multiplyScalar(E).add(v4);u.addScaledVector(v6,-w*dt).multiplyScalar(E)}
   clear(x,10.5);v6.copy(x).sub(c.x[k-1]);x.copy(c.x[k-1]).addScaledVector(v6,L/max(1e-3,v6.length()));px=v4.x;py=v4.y;pz=v4.z}
  c.on=1;
  c.ids.forEach((id,k)=>{v1.copy(c.pts[k+1]).sub(c.pts[k]).normalize().applyQuaternion(Rs);v2.copy(c.x[k+1]).sub(c.x[k]).normalize();q1.setFromUnitVectors(v1,v2).multiply(Rs);const p=PAR[id];LQ[id].copy(MQ[p]).invert().multiply(q1);MQ[id].copy(q1);MP[id].copy(c.x[k])})})};

export {MP,HEADI,v1,v2,animate,AS,MQ,LP,LQ,shift,FLAT,MV,twist,reach,refresh,ARM};
