/* The Flame Prince flies on his own cape: it spreads into two great wings, its hem breaks up into feathers, and the feathers burn. How the cloth
   itself moves is in cape.js. Here: how he beats and holds his wings, how his body lies in the air, and the fire at the feather tips */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,min,max,mix,ss,V,calm} from '../world/palette.js';
import {HS,bi} from '../world/hero.js';
import {MP,LQ,FLAT,AS,twist,refresh} from '../world/animation.js';
import {isAiming,toWorld} from './bow.js';
import {wingEdge} from './cape.js';
import * as F from './flame.js';

/* o: how far the wings are open (swings a little too far), fast: 0 slow, 1 stretched out, dive, aim, flare: braking before he lands,
   flap: how hard he beats, beat: where the wings are, -1 down to 1 up, bank: how he leans into a bend, eye: seen through his own eyes */
const ZERO={o:0,v:0,fast:0,dive:0,aim:0,flare:0,flap:0,ph:0,beat:0,bank:0,eye:0,was:false};
export const W={...ZERO};
export const resetWings=()=>{Object.assign(W,ZERO);for(const t of TAIL)t.n=0};
const lerp=(k,t,r,dt)=>W[k]+=(t-W[k])*(1-Math.exp(-dt*r));
/* how far he leans forwards */
export const pitch=()=>{const p=mix(mix(.98,1.34,W.fast),.10,W.flare);return mix(mix(p,1.55+(ST.FPV?.35:max(.28,min(P.da||1,ST.pitch-.37))),ss(0,1,W.dive)),mix(.10,.42,W.fast),W.aim)};
export const neck=g=>g*mix(mix(mix(.42,.55,W.fast),.08,W.flare),.20,W.dive)*(1-W.aim);
/* where each part of an arm points, as his chest sees it: x out, y up, z to the front */
const SLOW=[[.66,-.72,.20],[.52,-.80,.32],[.50,-.82,.26]],FAST=[[.46,-.88,.10],[.34,-.92,.18],[.28,-.95,.12]],DIVE=[[.20,-.96,-.18],[.10,-.99,-.06],[.08,-.99,-.05]],STOP=[[.72,-.42,.55],[.58,-.30,.75],[.55,.30,.78]];
export const arm=(s,k,o)=>{const w=sin(ST.time*2.3+s*2)*.03*(1-W.fast);if(ST.FPV){/* through his own eyes: his hands low at both sides */const p=pitch(),y=[-.52,-.10,-.02][k]+w,z=[.60,.92,.95][k],x=[.55,.16,.06][k];return o.set(x*(s?-1:1),y*cos(p)+z*sin(p),z*cos(p)-y*sin(p)).normalize()}
 o.set(...[0,1,2].map(i=>mix(mix(mix(SLOW[k][i],FAST[k][i],W.fast),STOP[k][i],W.flare),DIVE[k][i],W.dive)));/* the outer arm of a bend reaches out */o.x+=max(0,ST.turnV*(s?-1:1))*.35*(1-W.dive);o.y+=w;o.x*=s?-1:1;return o.normalize()};

/* the legs: together and stretched, one knee a little bent when he is slow */
const LEGS=[['UpLeg','Leg','Foot'],['UpLeg','Leg','Foot']].map((l,s)=>l.map(n=>bi((s?'Right':'Left')+n))),ax=V(1,0,0),q=new T.Quaternion();
export const pose=dt=>{const g=AS.gl;if(g<.02)return;const up=1-W.fast,w=sin(ST.time*2.1)*.05*up;
 LEGS.forEach((L,s)=>{for(const i of L)LQ[i].slerp(FLAT[i],g*.94);refresh(L[0]);const n=s?'Right':'Left',k=s?1:.25;
  twist(n+'UpLeg',q.setFromAxisAngle(ax,g*(mix(.02,-.50*k,up)+W.flare*-.35+w*(s?1:-1))));twist(n+'Leg',q.setFromAxisAngle(ax,g*(mix(.10,1.05*k,up)+W.flare*.35)));twist(n+'Foot',q.setFromAxisAngle(ax,g*mix(.75,.55,up)))})};

/* ---- the beat ---- */
export const move=(dt,air)=>{const on=P.gl,h=min(dt,.04),w=on?11:9.5,z=on?.6:1;
 if(on&&!W.was){W.flap=1.3;W.ph=PI*.35;take()}W.was=on;
 /* they spring open and swing a little too far, and fold without that */W.v+=(((on?1:0)-W.o)*w*w-2*z*w*W.v)*h;W.o=max(0,W.o+W.v*h);if(!on&&W.o<.02)W.o=W.v=0;
 lerp('dive',P.dive?1:0,P.dive?5.5:4,dt);lerp('aim',on&&isAiming()?1:0,7,dt);lerp('fast',on?ss(9,19,P.v):0,2.6,dt);lerp('flare',on&&air<.75&&!P.dive&&P.vy<0?1:0,on?7:5,dt);lerp('bank',on?ST.turnV:0,6,dt);lerp('eye',ST.FPV?1:0,9,dt);
 /* slow or climbing he beats them, at speed he holds them still */lerp('flap',on&&!P.dive?max(ss(10.6,8.6,P.v)*.85,ss(-.2,1.2,P.vy)*.9*(1-(P.held||0)*.7),W.flare*.8,W.aim*.55):0,on?1.8:6,dt);
 /* down is quick, up is slow */W.ph+=dt*(sin(W.ph)<0?7.6:5.4)*(.6+.4*min(1,W.flap));W.beat=cos(W.ph)*min(1.2,W.flap)};
const a=V(0,0,0),b=V(0,0,0),d=V(0,0,0),m=new T.Matrix4(),zz=V(0,0,1),s1=V(0,0,0),R=(x,y)=>x+(y-x)*Math.random();
const take=()=>{a.set(P.x,P.y+1.1,P.z);F.burst(a,16,2.6,V(0,.4,0),4,{r:3})};
/* ---- the fire ---- every feather of the hem ends in a flame. One shape, drawn as copies */
const NF=9;let tips;export const parts=()=>[tips];
export const make=()=>{const L=[];let id=0;for(const[w,l,c]of[[.17,1,0],[.075,.66,1]]){L.push([F.lick([V(0,0,-.42),V(0,0,.18),V(0,0,.62),V(0,0,l)],w,V(0,1,0),8),id++,c])}
 tips=new T.InstancedMesh(F.shape(L),F.flameM({wave:'.05'}),NF*2);tips.instanceMatrix.setUsage(T.DynamicDrawUsage);tips.frustumCulled=false;tips.visible=false;return parts()};
const TAIL=[0,1].map(()=>({n:0,p:Array.from({length:9},()=>V(0,0,0))}));let gap=0;
const up=V(0,0,0),side=V(0,0,0);
export const draw=dt=>{const o=ss(.35,.95,W.o),show=o>.02&&!P.hide;tips.visible=show;if(!show){for(const t of TAIL)t.n=0;return}
 let n=0;gap+=dt;const push=gap>1/40;if(push)gap=0;const v=ss(.35,1,max(W.fast,W.dive))*o;
 for(const s of[1,-1]){for(let i=ST.FPV?4:0;i<NF;i++){const u=(i+.5)/NF;wingEdge(s,u,a,d,side);up.crossVectors(d,side).normalize();side.crossVectors(up,d).normalize();
   const l=mix(.32,.66,u)*(1+.25*W.fast-.25*W.dive)*o*(calm?1:.88+.14*sin(ST.time*9+i*2.1+s)),w=mix(.62,.92,u)*o;
   m.makeBasis(side,up,d).scale(s1.set(w,w,l)).setPosition(a);tips.setMatrixAt(n++,m);
   if(!calm&&Math.random()<dt*(1.2+5*u*(.4+W.fast)))F.spark(a.x+d.x*l*.6,a.y+d.y*l*.6,a.z+d.z*l*.6,R(-.7,.7),R(-.2,1),R(-.7,.7),{d:R(.5,1.2),s:R(.012,.024),c:Math.random()<.4?F.HOT:F.WARM})}
  /* fast, the wing tips draw two lines of fire across the sky */
  const t=TAIL[s>0?0:1];wingEdge(s,.97,b,d,side);if(v<.05||ST.FPV){t.n=0;continue}if(!t.n){for(const p of t.p)p.copy(b);t.n=1}if(push)for(let i=8;i>0;i--)t.p[i].copy(t.p[i-1]);t.p[0].copy(b);for(let i=0;i<8;i++){const x=i/8,y=(i+1)/8;F.ribbon(t.p[i],t.p[i+1],.032*v*(1-x*.85),.032*v*(1-y*.85),x,y,1-x*.62,1-y*.62,s)}}
 tips.count=n;tips.instanceMatrix.needsUpdate=true;
 if(!ST.FPV)F.spot(toWorld(b,MP[bi('Spine2')]),2.2,F.WARM,0,.13*o)};
