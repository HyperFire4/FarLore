/* The wings of the Flame Prince. His cape burns away from the hem upwards, and out of the fire grow feathers of living flame, one after the other
   from the back to the tips. They never beat: he hangs in the air on hot fire. A ripple runs through them all the time, slow or climbing he lifts
   them into a high V and waves of heat run out to the tips, in a bend the inner wing draws in and the outer one stretches, to brake they spread like
   a fan in front of him, and in a dive they leave their places and whirl round him as a spiral of fire. When he lands they sink back into the cape */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,min,max,mix,ss,V,calm} from '../world/palette.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ,LQ,FLAT,AS,twist,refresh} from '../world/animation.js';
import {isAiming,toWorld} from './bow.js';
import {cam} from '../world/ink.js';
import * as F from './flame.js';

/* o: how far the wings are open (swings a little too far), fast: 0 slow, 1 stretched out, dive, aim, flare: braking before he lands, climb: lifted
   into a V, ph: the waves of heat that run through them then, spin: the whirl of the dive, bank: how he leans into a bend, eye: seen through his own eyes */
const ZERO={o:0,v:0,fast:0,dive:0,aim:0,flare:0,climb:0,ph:0,spin:0,bank:0,eye:0,was:false};
export const W={...ZERO};
export const resetWings=()=>{Object.assign(W,ZERO);for(const t of TAIL)t.n=0};
const lerp=(k,t,r,dt)=>W[k]+=(t-W[k])*(1-Math.exp(-dt*r));
/* how far he leans forwards */
export const pitch=()=>{const p=mix(mix(.98,1.34,W.fast),.10,W.flare);return mix(mix(p,1.55+(ST.FPV?.35:max(.28,min(P.da||1,ST.pitch-.37))),ss(0,1,W.dive)),mix(.10,.42,W.fast),W.aim)};
export const neck=g=>g*mix(mix(mix(.42,.55,W.fast),.08,W.flare),.20,W.dive)*(1-W.aim);
/* where each part of an arm points, as his chest sees it: x out, y up, z to the front */
const SLOW=[[.66,-.72,.20],[.52,-.80,.32],[.50,-.82,.26]],FAST=[[.46,-.88,.10],[.34,-.92,.18],[.28,-.95,.12]],DIVE=[[.20,-.96,-.18],[.10,-.99,-.06],[.08,-.99,-.05]],STOP=[[.72,-.42,.55],[.58,-.30,.75],[.55,.30,.78]];
export const arm=(s,k,o)=>{const w=sin(ST.time*2.3+s*2)*.03*(1-W.fast);if(ST.FPV){/* through his own eyes: arms spread along the wings and a little behind him, so that only the tips of the wings are in the picture */const p=pitch(),y=[-.30,-.42,-.50][k]+w,z=[-.30,-.34,-.30][k];return o.set(s?-.85:.85,y*cos(p)+z*sin(p),z*cos(p)-y*sin(p)).normalize()}
 o.set(...[0,1,2].map(i=>mix(mix(mix(SLOW[k][i],FAST[k][i],W.fast),STOP[k][i],W.flare),DIVE[k][i],W.dive)));/* the outer arm of a bend reaches out */o.x+=max(0,ST.turnV*(s?-1:1))*.35*(1-W.dive);o.y+=w;o.x*=s?-1:1;return o.normalize()};

/* the legs: together and stretched, one knee a little bent when he is slow */
const LEGS=[['UpLeg','Leg','Foot'],['UpLeg','Leg','Foot']].map((l,s)=>l.map(n=>bi((s?'Right':'Left')+n))),ax=V(1,0,0),q=new T.Quaternion();
export const pose=dt=>{const g=AS.gl;if(g<.02)return;const up=1-W.fast,w=sin(ST.time*2.1)*.05*up;
 LEGS.forEach((L,s)=>{for(const i of L)LQ[i].slerp(FLAT[i],g*.94);refresh(L[0]);const n=s?'Right':'Left',k=s?1:.25;
  twist(n+'UpLeg',q.setFromAxisAngle(ax,g*(mix(.02,-.50*k,up)+W.flare*-.35+w*(s?1:-1))));twist(n+'Leg',q.setFromAxisAngle(ax,g*(mix(.10,1.05*k,up)+W.flare*.35)));twist(n+'Foot',q.setFromAxisAngle(ax,g*mix(.75,.55,up)))})};

/* ---- how they are held ---- */
const R=(x,y)=>x+(y-x)*Math.random(),a=V(0,0,0),b=V(0,0,0),d=V(0,0,0);
export const move=(dt,air)=>{const on=P.gl,h=min(dt,.04),w=on?9:9.5,z=on?.62:1;
 if(on&&!W.was)F.burst(a.set(P.x,P.y+1.1,P.z),26,3,V(0,.4,0),4,{r:3});W.was=on;
 /* they open and swing a little too far, and fold without that */W.v+=(((on?1:0)-W.o)*w*w-2*z*w*W.v)*h;W.o=max(0,W.o+W.v*h);if(!on&&W.o<.02)W.o=W.v=0;
 lerp('dive',P.dive?1:0,P.dive?5.5:4,dt);lerp('aim',on&&isAiming()?1:0,7,dt);lerp('fast',on?ss(9,19,P.v):0,2.6,dt);lerp('flare',on&&air<.75&&!P.dive&&P.vy<0?1:0,on?7:5,dt);lerp('bank',on?ST.turnV:0,6,dt);lerp('eye',ST.FPV?1:0,9,dt);
 lerp('climb',on&&!P.dive?max(ss(10.6,8.6,P.v)*.8,ss(-.2,1.2,P.vy)):0,2.2,dt);W.spin+=dt*5.2*W.dive;W.ph+=dt*.95};

/* ---- the feathers ---- seg: which part of the wing carries it, t: how far out on it, l: length, w: width (centimetres), a: where it points in degrees
   from straight out, minus is towards his feet, z: its layer, tip: 0 at his back, 1 at the wing tip, r: its place in the whirl */
const PLAN=[],row=(k,seg,n,t0,t1,l0,l1,w,a0,a1,z)=>{for(let i=0;i<n;i++){const u=n>1?i/(n-1):0;PLAN.push({k,seg,t:mix(t0,t1,u),l:mix(l0,l1,sin(u*PI*.62)),w,a:mix(a0,a1,u**1.1),z:z-i*.2,tip:(seg+mix(t0,t1,u))/3})}};
row(0,0,3,.15,.9,66,78,17,-97,-92,1);row(0,1,6,.06,.97,84,102,18,-93,-80,1);row(0,2,8,.08,1,112,150,16.5,-74,-6,1);
row(1,0,3,.1,.9,42,48,15,-96,-90,-3);row(1,1,5,.05,.95,54,62,15.5,-91,-78,-3);row(1,2,6,.06,1,66,76,14.5,-72,-12,-3);
row(2,0,3,.1,.9,24,27,13,-94,-90,-6.5);row(2,1,5,.05,.95,30,33,13.5,-88,-76,-6.5);row(2,2,5,.05,.98,33,36,13,-68,-18,-6.5);
const NF=PLAN.length,ROWS=[0,1,2].map(k=>PLAN.filter(g=>g.k===k));for(const l of ROWS)l.forEach((g,i)=>g.r=(i+.25)/l.length);const FAR=ROWS[0][ROWS[0].length-1];
const SEG=[50,58,54],GLIDE=[38,6,-14],SHUT=[-60,-75,-85];
/* one feather: a blade of flame with a high ridge along its middle, and a glowing quill in it */
let fan;export const parts=()=>[fan];
export const make=()=>{const g=F.lick([V(0,0,0),V(.33,0,0),V(.66,0,0),V(1.08,0,0)],.80,V(0,0,1),10),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/1.08;p.setZ(i,(i%3===1?-.42*sin(min(1,x*1.15+.08)*PI)**.7:0)-.5*x*x)}
 fan=new T.InstancedMesh(F.shape([[g,0,0]]),F.flameM({wave:'.05',lit:true}),NF*2);fan.instanceMatrix.setUsage(T.DynamicDrawUsage);fan.frustumCulled=false;fan.visible=false;return parts()};

const D=PI/180,SP=bi('Spine2'),q0=new T.Quaternion(),m=new T.Matrix4(),n=V(0,0,0),side=V(0,0,0),p=V(0,0,0),pd=V(0,0,0),dd=V(0,0,0),dn=V(0,0,0),sc=V(1,1,1),e=V(0,0,0),J=[0,1,2,3].map(()=>V(0,0,0)),A=[0,0,0],PH=[0,0,0];
const TAIL=[0,1].map(()=>({n:0,p:Array.from({length:12},()=>V(0,0,0))}));let gap=0;
/* from the frame of his back into the world: places and directions */
const place=v=>toWorld(v,v.sub(BP[SP]).applyQuaternion(q0).add(MP[SP])),point=v=>{v.applyQuaternion(q0);const s=sin(P.a),c=cos(P.a),x=v.x,z=v.z;v.x=x*c+z*s;v.z=z*c-x*s;return v};
export const draw=dt=>{const show=W.o>.05&&!P.hide;fan.visible=show;if(!show){for(const t of TAIL)t.n=0;return}
 q0.copy(BQ[SP]).invert().premultiply(MQ[SP]);fan.material.uniforms.uHeat.value=.10+.35*W.dive+.15*W.climb;
 const tm=calm?0:ST.time,near=W.eye*(1-ss(.1,.6,W.dive));let c=0;gap+=dt;const push=gap>1/40;if(push)gap=0;const trail=ss(.35,1,max(W.fast,W.dive))*min(1,W.o);
 for(const s of[1,-1]){const inner=max(0,-W.bank*s),outer=max(0,W.bank*s),up=W.climb*(1-W.aim*.6);
  /* the arm of the wing: three joints, each one turns further than the one before */
  J[0].set(s*7,141,-17);let ph=0;for(let i=0;i<3;i++){const o=max(0,min(1.12,W.o*1.5-i*.22)),f=1-inner*[.12,.28,.34][i];
   A[i]=mix(SHUT[i],GLIDE[i]+W.fast*[-14,-22,-30][i]+up*[10,14,20][i]+W.flare*[14,26,40][i]-inner*[6,16,26][i]+outer*6,o)*D;
   ph+=(.10+up*[.34,.16,.10][i]+W.flare*[-.10,-.30,-.42][i]+W.fast*[.02,.06,.10][i]+sin(tm*1.15-i*.9)*.022)*min(1,o);PH[i]=ph;
   const l=SEG[i]*mix(.15,1,min(1,o))*f*(1+.06*outer);J[i+1].set(cos(A[i])*cos(ph)*s*l,sin(A[i])*l,-cos(A[i])*sin(ph)*l).add(J[i])}
  for(const g of PLAN){const i=g.seg,o=max(0,min(1.08,W.o*1.7-g.tip*.68)),open=min(1,o);if(o<.03)continue;
   /* a ripple runs through them from his back to the tips, as through a banner of fire */const w=sin(tm*(2.6+1.6*W.fast)-g.tip*6.5-g.k*.5),beat=W.ph%1*1.5-.15,heat=up*Math.exp(-(((beat-g.tip)/.15)**2));
   const an=(mix(-94,g.a-W.fast*mix(3,20,g.tip)+W.flare*g.tip*34+up*g.tip*9-inner*g.tip*20,o)+w*2.6*(.3+g.tip))*D,f=PH[i]+(.05+w*.055*(.4+g.tip))*open-.10*g.k*.5+heat*.12;
   p.lerpVectors(J[i],J[i+1],g.t);p.z+=g.z*open;d.set(cos(an)*cos(f)*s,sin(an),-cos(an)*sin(f));n.set(-sin(f)*s,0,-cos(f));
   let l=g.l*mix(.25,1,o)*(1+.30*heat-.10*inner)*(calm?1:1+.05*sin(tm*7+g.tip*20+g.k*2)),wd=g.w*mix(.35,1,open)*(1+.22*heat);
   /* the dive: they whirl round him, layer over layer, and trail away behind */
   const dv=ss(0,1,W.dive*1.5-g.tip*.5);if(dv>.001){const r=(g.r*.5+(s>0?0:.5))*PI*2+W.spin*(1+.18*g.k)+g.k*.7,x=sin(r),y=cos(r),k=[1,.92,.8][g.k],lean=[.20,.26,.34][g.k],sw=.42;
    pd.set(x*31*k,[136,146,153][g.k],-6-y*27*k);dd.set(x*lean+y*sw,-.92,-y*lean+x*sw).normalize();dn.set(x,.2,-y);p.lerp(pd,dv);d.lerp(dd,dv).normalize();n.lerp(dn,dv);l=mix(l,g.l*1.12,dv);wd=mix(wd,g.w*.74,dv)}
   place(p);point(d);point(n);l*=HS;wd*=HS;
   /* through his own eyes the wings would be behind him: there the outer feathers are held out at both sides of the view, in metres from the eye */
   if(near>.01){if(g.seg===0||g.k)continue;const u=(g.tip-1/3)*1.5;pd.set(s*3.35,mix(-1.0,.10+W.climb*.35,u)+w*.05+s*W.bank*.25,mix(-.9,-1.9+.4*W.fast,u)).applyQuaternion(cam.quaternion);pd.x+=P.x;pd.y+=P.y+1.6;pd.z+=P.z;
    dd.set(-s*mix(.18,.40,u),mix(-.30,.42,u)+w*.07,-.85).normalize().applyQuaternion(cam.quaternion);dn.set(-s*.75,.5,.4).applyQuaternion(cam.quaternion);wd*=1+.35*near;p.lerp(pd,near);d.lerp(dd,near).normalize();n.lerp(dn,near)}
   side.crossVectors(n,d).normalize();n.crossVectors(d,side);fan.setMatrixAt(c++,m.makeBasis(d,side,n.negate()).scale(sc.set(l,wd,wd)).setPosition(p));
   if(!calm&&g.k===0&&Math.random()<dt*(1+4*g.tip*(.4+W.fast)+3*W.dive+8*heat))F.spark(p.x+d.x*l,p.y+d.y*l,p.z+d.z*l,R(-.7,.7),R(-.2,1),R(-.7,.7),{d:R(.5,1.2),s:R(.012,.024),c:Math.random()<.4?F.HOT:F.WARM});
   /* fast, the tips draw two lines of fire across the sky. In the whirl of the dive they become a double spiral */
   if(g===FAR){b.copy(p).addScaledVector(d,l*.92);const t=TAIL[s>0?0:1];if(trail<.05||ST.FPV){t.n=0;continue}if(!t.n){for(const o of t.p)o.copy(b);t.n=1}const L=t.p.length-1;if(push)for(let i=L;i>0;i--)t.p[i].copy(t.p[i-1]);t.p[0].copy(b);for(let i=0;i<L;i++){const x=i/L,y=(i+1)/L;F.ribbon(t.p[i],t.p[i+1],.05*trail*(1-x*.85),.05*trail*(1-y*.85),x,y,1-x*.62,1-y*.62,s)}}}}
 fan.count=c;fan.instanceMatrix.needsUpdate=true;
 if(!ST.FPV)F.spot(toWorld(e,MP[SP]),2.2,F.WARM,0,.13*min(1,W.o))};
