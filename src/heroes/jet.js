/* The Flame Prince flies like a comet: jets of fire from his palms and the soles of his feet carry him. Slow, he stands upright on them; fast,
   he lies on the air with his arms swept back and a tail of fire behind him; in a dive he is a ball of fire, head first */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,min,max,mix,ss,V,calm} from '../world/palette.js';
import {HS,bi,BQ} from '../world/hero.js';
import {MP,MQ,LQ,FLAT,AS,twist,refresh} from '../world/animation.js';
import {isAiming,BOW,toWorld} from './bow.js';
import * as F from './flame.js';

/* o: how much he flies, fast: 0 upright, 1 stretched out, dive, aim, flare: braking before he lands, fire: how strong the jets are */
export const W={o:0,fast:0,dive:0,aim:0,flare:0,fire:0,was:false};
export const resetJets=()=>{Object.assign(W,{o:0,fast:0,dive:0,aim:0,flare:0,fire:0,was:false});for(const t of TAIL)t.n=0};
const lerp=(k,t,r,dt)=>W[k]+=(t-W[k])*(1-Math.exp(-dt*r));
/* how far he leans forwards */
export const pitch=()=>{const p=mix(mix(.38,1.24,W.fast),-.12,W.flare);return mix(mix(p,1.55+(ST.FPV?.35:max(.28,min(P.da||1,ST.pitch-.37))),ss(0,1,W.dive)),mix(.10,.42,W.fast),W.aim)};
export const neck=g=>g*mix(mix(mix(.16,.50,W.fast),.05,W.flare),.20,W.dive)*(1-W.aim);
/* where each part of an arm points, as his chest sees it: x out, y up, z to the front */
const SLOW=[[.62,-.74,.10],[.42,-.86,.28],[.60,-.74,.10]],FAST=[[.34,-.90,-.26],[.24,-.96,-.10],[.20,-.97,-.12]],DIVE=[[.20,-.96,-.18],[.10,-.99,-.06],[.08,-.99,-.05]],STOP=[[.72,-.42,.55],[.58,-.30,.75],[.55,.30,.78]];
export const arm=(s,k,o)=>{const w=sin(ST.time*2.3+s*2)*.03*(1-W.fast);if(ST.FPV){/* through his own eyes: the burning hands low at both sides */const p=pitch(),y=[-.52,-.10,-.02][k]+w,z=[.60,.92,.95][k],x=[.55,.16,.06][k];return o.set(x*(s?-1:1),y*cos(p)+z*sin(p),z*cos(p)-y*sin(p)).normalize()}
 o.set(...[0,1,2].map(i=>mix(mix(mix(SLOW[k][i],FAST[k][i],W.fast),STOP[k][i],W.flare),DIVE[k][i],W.dive)));/* the outer arm of a bend reaches out */o.x+=max(0,ST.turnV*(s?-1:1))*.35*(1-W.dive);o.y+=w;o.x*=s?-1:1;return o.normalize()};

/* the legs: together and stretched, one knee a little bent when he is slow */
const LEGS=[['UpLeg','Leg','Foot'],['UpLeg','Leg','Foot']].map((l,s)=>l.map(n=>bi((s?'Right':'Left')+n))),ax=V(1,0,0),q=new T.Quaternion();
export const pose=dt=>{const g=AS.gl;if(g<.02)return;const up=1-W.fast,w=sin(ST.time*2.1)*.05*up;
 LEGS.forEach((L,s)=>{for(const i of L)LQ[i].slerp(FLAT[i],g*.94);refresh(L[0]);const n=s?'Right':'Left',k=s?1:.25;
  twist(n+'UpLeg',q.setFromAxisAngle(ax,g*(mix(.02,-.50*k,up)+W.flare*-.35+w*(s?1:-1))));twist(n+'Leg',q.setFromAxisAngle(ax,g*(mix(.10,1.05*k,up)+W.flare*.35)));twist(n+'Foot',q.setFromAxisAngle(ax,g*mix(.75,.55,up)))})};

/* ---- the fire ---- four jets: feet and palms, each of crossed flames one metre long */
let jets;export const parts=()=>[jets];
export const make=()=>{const L=[];let id=0;for(const r of[0,1.05,2.1])for(const[w,l,c]of[[.20,1,0],[.085,.62,1]]){const n=V(cos(r),sin(r),0);if(c&&r)continue;L.push([c?F.bar([V(0,0,0),V(0,0,.25),V(0,0,l)],.07,.012,6,6):F.lick([V(0,0,-.04),V(0,0,.3),V(0,0,.65),V(0,0,l)],w,n,8),id++,c])}
 jets=new T.InstancedMesh(F.shape(L),F.flameM({wave:'.045'}),13);jets.instanceMatrix.setUsage(T.DynamicDrawUsage);jets.frustumCulled=false;jets.visible=false;return parts()};
const PT=[['LeftFoot',[8.2,1.5,-1],[0,-1,.1]],['RightFoot',[-8.2,1.5,-1],[0,-1,.1]],['LeftHand',[78,141,-7.3],[.55,-.83,0]],['RightHand',[-78,141,-7.3],[-.55,-.83,0]]].map(([b,p,d])=>[bi(b),V(...p),V(...d).normalize()]);
const m=new T.Matrix4(),zz=V(0,0,1),a=V(0,0,0),b=V(0,0,0),d=V(0,0,0),s1=V(0,0,0),AT=[0,1,2,3].map(()=>V(0,0,0)),DIR=[0,1,2,3].map(()=>V(0,0,1)),R=(x,y)=>x+(y-x)*Math.random();
const DD=V(0,0,1),TAIL=[0,1].map(()=>({n:0,p:Array.from({length:14},()=>V(0,0,0))}));let gap=0,pB;
export const move=(dt,air)=>{const on=P.gl,sp=Math.hypot(P.v,P.vy);pB??=PT.map(([i,p])=>p.clone());
 lerp('dive',P.dive?1:0,P.dive?5:3.4,dt);lerp('aim',on&&isAiming()?1:0,7,dt);lerp('fast',on?ss(9,19,P.v)*(P.vy>2.5?.75:1):0,2.6,dt);lerp('flare',on&&air<.75&&!P.dive&&P.vy<0?1:0,on?7:5,dt);
 if(on&&!W.was){W.fire=1.7;take()}W.was=on;lerp('o',on?1:0,on?9:6,dt);lerp('fire',on?.62+.30*ss(12,23,P.v)+.8*W.dive+.35*ss(0,5,P.vy)+.25*W.flare:0,on?4:9,dt)};
const take=()=>{/* he lights them */a.set(P.x,P.y+.1,P.z);F.spark(a.x,a.y+.3,a.z,0,0,0,{k:0,s:2.2,d:.35,c:F.HOT,g:0,wob:0});F.burst(a,26,4.5,V(0,-1,0),5,{r:3})};
export const draw=dt=>{const o=W.o,show=o>.03&&!P.hide;jets.visible=show;if(!show){for(const t of TAIL)t.n=0;return}
 const k=calm?1:.90+.10*sin(ST.time*41);let n=0;const sa=sin(P.a),ca=cos(P.a),bowed=BOW.hold;
 PT.forEach(([i,,dd],j)=>{const foot=j<2,p=pB[j];q.copy(BQ[i]).invert().premultiply(MQ[i]);/* in the skeleton: where the sole or palm is and where it faces */a.copy(p).sub(REST[i]).applyQuaternion(q).add(MP[i]);toWorld(AT[j],a);d.copy(dd).applyQuaternion(q);
  /* the fire bends away from where he flies */b.set(d.x*ca+d.z*sa,d.y,d.z*ca-d.x*sa);d.set(-sa*P.v,-P.vy,-ca*P.v);const sp=d.length();if(sp>.1)b.lerp(d.divideScalar(sp),foot?.35+.5*W.fast:.25+.4*W.fast);DIR[j].copy(b.normalize());
  const f=W.fire*o*(foot?1:.62*(1-bowed*(j===2?1:max(BOW.aim,BOW.nock)))),l=(foot?1.05:.55)*f*k*(1+.45*W.fast)*(ST.FPV?.7:1),w=(foot?1:.72)*(.55+.5*f)*(ST.FPV?.7:1);
  jets.setMatrixAt(n++,m.compose(AT[j],q.setFromUnitVectors(zz,DIR[j]),s1.set(w*min(1,f*4),w*min(1,f*4),max(.001,l))));
  /* he sees his own hands burn */if(ST.FPV&&!foot&&f>.05){const fl=.8+.2*sin(ST.time*13+j);for(const[x,h,o2]of[[0,.13,0],[.05,.09,1],[-.05,.10,2]]){a.copy(AT[j]);a.x+=ca*x;a.z-=sa*x;a.y+=.05+h*.5;b.set(-sa*.7,1,-ca*.7).normalize();F.tuft(a,h*.42*f*fl*1.4,h*f*fl*1.4,1,j*3+o2,b)}}
  if(f>.05){a.copy(AT[j]).addScaledVector(DIR[j],.12);F.spot(a,(foot?.42:.28)*(.6+.5*f)*(ST.FPV?.6:1),F.HOT,0,.55*min(1,f));if(!calm&&Math.random()<dt*(foot?26:12)*(1+W.fast))F.spark(a.x,a.y,a.z,DIR[j].x*R(2,6)+R(-.6,.6),DIR[j].y*R(2,6)+R(-.6,.6),DIR[j].z*R(2,6)+R(-.6,.6),{d:R(.35,.9),s:R(.012,.024),c:Math.random()<.4?F.HOT:F.WARM})}});
 /* fast, both feet draw a line of fire across the sky */
 const v=W.fast*o;gap+=dt;const push=gap>1/40;if(push)gap=0;TAIL.forEach((t,j)=>{b.copy(AT[j]).addScaledVector(DIR[j],.35);if(v<.25||ST.FPV){t.n=0;return}if(!t.n){for(const p of t.p)p.copy(b);t.n=1}if(push){for(let i=13;i>0;i--)t.p[i].copy(t.p[i-1])}t.p[0].copy(b);const wd=(.13+.10*W.dive)*v;for(let i=0;i<13;i++){const x=i/13,y=(i+1)/13;F.ribbon(t.p[i],t.p[i+1],wd*(1-x*.85),wd*(1-y*.85),x,y,1-x*.62,1-y*.62,j*3)}});
 /* the dive: a cone of fire round him, from his head backwards */
 if(W.dive>.1){d.set(sa*P.v,P.vy,ca*P.v).normalize();a.copy(MP[bi('Head')]);toWorld(b,a);b.addScaledVector(d,.45);const D=ss(.1,1,W.dive);
  if(!ST.FPV){const u=s1.set(0,1,0).cross(d).normalize().clone(),w=V(0,0,0).crossVectors(d,u);for(let i=0;i<9;i++){const r=i/9*PI*2+ST.time*1.4,c=cos(r),e=sin(r),l=(1.5+.5*sin(i*2.6))*D*k;a.copy(b).addScaledVector(u,c*.13).addScaledVector(w,e*.13).addScaledVector(d,-.05);DD.copy(d).multiplyScalar(-1).addScaledVector(u,c*.26).addScaledVector(w,e*.26).normalize();jets.setMatrixAt(n++,m.compose(a,q.setFromUnitVectors(zz,DD),V(1.05*D,1.05*D,l)))}}
  F.spot(b,ST.FPV?.0:1.5*D,F.WARM,0,.35*D)}
 jets.count=n;jets.instanceMatrix.needsUpdate=true;
 if(!ST.FPV)F.spot(toWorld(b,MP[bi('Hips')]),1.7,F.WARM,0,.12*o)};
const REST={};export const setRest=BP=>{for(const[i]of PT)REST[i]=BP[i]};
