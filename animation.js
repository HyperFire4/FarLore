/* Character animation and coat cloth */
import * as T from 'three';
import {P,ST} from './state.js';
import {PI,sin,cos,min,max,floor,atan2,mix,ss,calm,rr,V} from './palette.js';
import {hero,GL,AN,HS,BN,bi,BP,BQ,PAR,NM,CH,BONES,FT,faceM} from './hero.js';

/* =============== ANIMATION =============== */
const CLIP={};for(const k in AN.clips){const c=AN.clips[k],s=atob(c.q),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);CLIP[k]={n:c.n,d:c.n/c.fps,h:c.h,q:new Int16Array(u.buffer)}}
BONES[bi('Head')].scale.setScalar(1.1);
const LQ=BN.map(()=>new T.Quaternion()),MQ=BN.map(()=>new T.Quaternion()),MP=BN.map(()=>V(0,0,0)),LP=BONES.map(b=>b.position.clone()),RESTL=BONES.map(b=>b.quaternion.clone()),acc=new Float64Array(NM*4),HI=bi('Hips'),HEADI=bi('Head');
const sample=(c,t,w,hp)=>{if(w<=.001)return;const f=((t%1)+1)%1*c.n,a=floor(f)%c.n,b=(a+1)%c.n,k=f-floor(f),A=a*NM*4,B=b*NM*4,q=c.q;for(let i=0;i<NM*4;i+=4){let s=0,r=0;for(let j=0;j<4;j++)s+=q[A+i+j]*q[B+i+j];const v=[0,0,0,0];s=s<0?-1:1;for(let j=0;j<4;j++){v[j]=q[A+i+j]*(1-k)+q[B+i+j]*k*s;r+=v[j]*acc[i+j]}r=(r<0?-1:1)*w/32767;for(let j=0;j<4;j++)acc[i+j]+=v[j]*r}hp[0]+=mix(c.h[a*2],c.h[b*2],k)*w;hp[1]+=mix(c.h[a*2+1],c.h[b*2+1],k)*w};
const FKI=i=>{const p=PAR[i];if(p<0){MQ[i].copy(LQ[i]);MP[i].copy(LP[i])}else{MQ[i].copy(MQ[p]).multiply(LQ[i]);MP[i].copy(LP[i]).applyQuaternion(MQ[p]).add(MP[p])}};
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),v1=V(0,0,0),v2=V(0,0,0),v3=V(0,0,0);
/* point a bone along a direction (model space), blended by w; used for poses that have no clip yet */
const aim=(n,ch,d,w)=>{const i=bi(n);FKI(i);if(w<.01)return;v1.copy(BP[bi(ch)]).sub(BP[i]).normalize();q1.setFromUnitVectors(v1,v2.set(...d).normalize()).multiply(BQ[i]);q2.copy(MQ[PAR[i]]).invert().multiply(q1);LQ[i].slerp(q2,w);FKI(i)};
const pose=(o,w)=>{if(w<.01)return;for(const s of['Left','Right']){const e=s==='Left'?1:-1,m=d=>[d[0]*e,d[1],d[2]],L=o[s]||o;FKI(bi(s+'Shoulder'));aim(s+'UpLeg',s+'Leg',m(L.ul),w);aim(s+'Leg',s+'Foot',m(L.ll),w);aim(s+'Foot',s+'ToeBase',m(L.ft),w);aim(s+'Arm',s+'ForeArm',m(L.ua),w);aim(s+'ForeArm',s+'Hand',m(L.fa),w);FKI(bi(s+'Hand'))}};
const AS={ph:0,it:0,air:0,gl:0,sw:0,bt:2,mv:0,rn:0,back:0,lx:0,lz:0,ly:0,vy:0,lean:0,la:0};
const animate=(dt,sp,back)=>{const S=AS,e=(k,t,r)=>S[k]+=(t-S[k])*min(1,dt*r);e('air',!P.gr&&!P.gl&&P.airT>.07?1:0,12);e('gl',P.gl?1:0,7);e('sw',P.swim?1:0,7);e('mv',ss(.08,1.1,sp),14);e('rn',ss(1.9,3.4,sp),9);e('vy',P.vy,10);
 const wr=sp/1.02/CLIP.walk.d,rr2=min(1.8,sp/3.95)/CLIP.run.d;S.ph+=dt*mix(min(2,sp/1.02)/CLIP.walk.d,rr2,S.rn)*(back?-1:1);S.it+=dt/CLIP.idle.d;
 acc.fill(0);const hp=[0,0];sample(CLIP.idle,S.it,1-S.mv,hp);sample(CLIP.walk,S.ph,S.mv*(1-S.rn),hp);sample(CLIP.run,S.ph,S.mv*S.rn,hp);
 for(let i=0;i<NM;i++)LQ[i].set(acc[i*4],acc[i*4+1],acc[i*4+2],acc[i*4+3]).normalize();LP[HI].set(hp[0],hp[1],0);
 /* lean into turns, and into the glide or swim */
 const tr=atan2(sin(P.a-S.la),cos(P.a-S.la))/max(dt,.001);S.la=P.a;e('lean',max(-.22,min(.22,-tr*.045))*S.rn*S.mv,6);const pit=S.gl*.95+S.sw*(sp>1?1.25:.12)+S.air*.12;q1.setFromEuler(new T.Euler(pit,0,S.lean-S.gl*ST.turnV*.4));LQ[HI].premultiply(q1);LP[HI].y=mix(LP[HI].y,101,max(S.air,S.gl,S.sw));for(let i=0;i<NM;i++)FKI(i);
 if(S.air>.01){const up=min(1,max(0,S.vy/6+.4));pose({Left:{ul:[.08,-.75-.2*(1-up),.75*up+.1],ll:[0,-.9,-.55*up-.12],ft:[0,-.75,.6],ua:[.8,-.35+.5*(1-up),-.15],fa:[.45,-.1+.5*(1-up),.7]},Right:{ul:[.1,-1,-.25*up+.22*(1-up)],ll:[0,-.8,-.7],ft:[0,-.9,.4],ua:[.75,-.3+.6*(1-up),.3],fa:[.5,.1+.4*(1-up),.65]}},S.air)}
 if(S.gl>.01){const k=calm?0:sin(ST.time*2.1)*.07;pose({ul:[.1,-.5,-.86+k],ll:[.02,-.32,-.95],ft:[0,-.5,-.86],ua:[.14,1,.16],fa:[-.12,1,.02]},S.gl)}
 if(S.sw>.01){const t=ST.time*(sp>1?5:2.6),k=sin(t),c=cos(t);if(sp>1)pose({Left:{ul:[.06,-.25+.22*k,-1],ll:[0,-.2+.1*k,-1],ft:[0,-.5,-.8],ua:[.55+.35*c,.1+.2*k,.75*k+.2],fa:[.3+.3*c,-.15,.95*max(0,k)+.1]},Right:{ul:[.06,-.25-.22*k,-1],ll:[0,-.2-.1*k,-1],ft:[0,-.5,-.8],ua:[.55+.35*c,.1+.2*k,.75*k+.2],fa:[.3+.3*c,-.15,.95*max(0,k)+.1]}},S.sw);else pose({Left:{ul:[.2,-.9,.4+.3*k],ll:[.05,-.9,-.35],ft:[0,-.9,.4],ua:[.85,-.25,.3+.3*c],fa:[.7,-.1,.6*c+.3]},Right:{ul:[.2,-.9,.4-.3*k],ll:[.05,-.9,-.35],ft:[0,-.9,.4],ua:[.85,-.25,.3-.3*c],fa:[.7,-.1,.3-.6*c]}},S.sw)}
 /* keep the head up when the body tips forward */
 if(pit>.02){const i=bi('Neck');for(const n of['Neck','Head']){const j=bi(n);q1.setFromEuler(new T.Euler(-pit*.42,0,0));q2.copy(MQ[PAR[j]]).invert().multiply(q1).multiply(MQ[PAR[j]]);LQ[j].premultiply(q2);for(let k=i;k<NM;k++)FKI(k)}}
 for(let i=0;i<NM;i++)FKI(i);cloth(dt);
 for(let i=0;i<BONES.length;i++){BONES[i].quaternion.copy(LQ[i])}BONES[HI].position.copy(LP[HI]);
 if(S.gl>.05){const l=MP[bi('LeftHandMiddle1')],r=MP[bi('RightHandMiddle1')];GL.position.set((l.x+r.x)/2*HS,(l.y+r.y)/2*HS+.02,(l.z+r.z)/2*HS)}
 S.bt-=dt;if(S.bt<0)S.bt=calm?3:rr(2,5.5);const sh=S.bt<.13?1:0;if(faceM.map!==FT[sh])faceM.map=FT[sh]};
/* =============== CLOTH: coat tails =============== */
const toM=new T.Matrix4(),toW=new T.Matrix4(),capA=V(0,0,0),capB=V(0,0,0);let clothT=0;
const pushOut=(p,a,b,r)=>{v2.copy(b).sub(a);const t=min(1,max(0,v3.copy(p).sub(a).dot(v2)/v2.lengthSq()));v2.multiplyScalar(t).add(a);v3.copy(p).sub(v2);const d=v3.length();if(d<r&&d>.01)p.addScaledVector(v3,(r-d)/d)};
const cloth=dt=>{toW.compose(hero.position,q1.setFromAxisAngle(v1.set(0,1,0),P.a),v2.set(HS,HS,HS));toM.copy(toW).invert();const n=2,h=min(.025,dt/n);
 for(const c of CH){const A=c.anchor,Rr=MQ[A].clone().multiply(BQ[A].clone().invert()),tar=c.pts.map(p=>p.clone().sub(BP[A]).applyQuaternion(Rr).add(MP[A]));
  if(!c.p.length||c.p[0].distanceTo(v1.copy(tar[0]).applyMatrix4(toW))>1.6){c.p=tar.map(p=>p.clone().applyMatrix4(toW));c.o=c.p.map(p=>p.clone())}
  const wt=tar.map(p=>p.clone().applyMatrix4(toW));for(let s=0;s<n;s++){for(let k=0;k<c.p.length;k++){const p=c.p[k],o=c.o[k];if(!k){p.lerp(wt[0],(s+1)/n);o.copy(p);continue}v1.copy(p).sub(o).multiplyScalar(c.drag);o.copy(p);p.add(v1);p.y-=c.grav*h*h;if(c.wind&&!calm){const w=.9+.6*sin(ST.time*1.3+k*.6);p.x+=(sin(P.a+PI+.5)*w+sin(ST.time*3.1+k)*.7)*h*h*2.2;p.z+=(cos(P.a+PI+.5)*w)*h*h*2.2;p.y+=sin(ST.time*4+k*1.1)*h*h*2.4}p.lerp(wt[k],1-(1-c.stiff)**(h*60))}
   for(let it=0;it<2;it++){for(let k=1;k<c.p.length;k++){const p=c.p[k];p.applyMatrix4(toM);if(c.leg)for(const S of['Left','Right']){pushOut(p,MP[bi(S+'UpLeg')],MP[bi(S+'Leg')],14);pushOut(p,MP[bi(S+'Leg')],MP[bi(S+'Foot')],12.5)}if(c.body){pushOut(p,MP[HI],MP[bi('Spine2')],19);for(const S of['Left','Right'])pushOut(p,MP[bi(S+'UpLeg')],MP[bi(S+'Leg')],17)}p.applyMatrix4(toW);v1.copy(p).sub(c.p[k-1]);const L=c.len[k-1]*HS;p.copy(c.p[k-1]).addScaledVector(v1,L/max(1e-4,v1.length()))}}}
  const mp=c.p.map(p=>p.clone().applyMatrix4(toM));c.ids.forEach((id,k)=>{v1.copy(c.pts[k+1]).sub(c.pts[k]).normalize().applyQuaternion(Rr);v2.copy(mp[k+1]).sub(mp[k]).normalize();q1.setFromUnitVectors(v1,v2).multiply(Rr);const p=PAR[id];LQ[id].copy(MQ[p]).invert().multiply(q1);MQ[id].copy(q1);MP[id].copy(mp[k])})}};

export {MP,HEADI,v1,v2,animate};
