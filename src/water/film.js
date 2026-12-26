/* The film: a camera outside of a train or a ship. A scene says what it follows:
   key: the thing itself, x: points along it (place and heading), first the front, lift: how high above them it looks,
   dist: how far away a view by hand is, soft: how quickly a view turns that is led by look(), near: never closer than this.
   Either look: head => [yaw, pitch, distance, point], for a view that glides on without an end,
   or shot: one take of the film, see ridefilm.js. A new take is a clean cut, and inside a take nothing moves by leaps.
   Whoever turns the view by hand leads it himself, until he lets go for a while */
import {ST,P} from '../world/state.js';
import {PI,sin,cos,min,max,hypot,atan2,mix,V} from '../world/palette.js';
import {lookRound,castFar} from '../world/collide.js';
import {domeAt,raw} from './land.js';
const F={on:false,key:null,yaw:0,pit:0,d:0,c:0,h:0,clear:1,goal:1,t:0,hand:false,id:null,turn:0,fov:0},mid=V(),want=V(),aim=V(),tn=x=>atan2(sin(x),cos(x)),HOLD=6;
const lensOf=cam=>(cam.aspect<1?72:56)+(ST.FPV?16:0),setFov=(cam,f)=>{if(Math.abs(cam.fov-f)>.02){cam.fov=f;cam.updateProjectionMatrix()}};
/* what does not count as being in the way: the line itself, or the rings of the tunnel would push the camera to and fro all the time */
const solid=o=>!o.src.g.onLine;
/* free way from a to b, looked up in what lookRound picked last */
export const freeWay=(a,b)=>{const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=hypot(x,y,z)||1;return castFar(a.x,a.y,a.z,x/l,y/l,z/l,l)/l};
export const pick=(x,y,z,r)=>lookRound(x,y,z,r,solid);
const film=on=>{if(F.bars!==on){F.bars=on;ST.onFilm?.(on)}};
export const handed=()=>F.hand;
export const follow=(cam,dt,s)=>{if(!s){if(F.on){F.on=false;F.key=null;F.hand=false;setFov(cam,lensOf(cam)+(cam.kick||0))}film(false);return}
 const x=s.x,fresh=!F.on||F.key!==s.key;
 const at=c=>{c=max(0,min(x.length-1,c));const i=min(x.length-2,Math.floor(c)),f=c-i,a=x[i],b=x[i+1];return[mix(a.x,b.x,f),mix(a.y,b.y,f)+s.lift,mix(a.z,b.z,f),a.a+tn(b.a-a.a)*f]};
 const head=at(1)[3];if(fresh){F.on=true;F.key=s.key;F.hand=false;F.clear=F.goal=1;F.t=0;F.h=head;F.id=F.last=null;F.turn=0;ST.lookT=99}
 const hand=ST.drag||ST.lookT<HOLD,E=r=>1-Math.exp(-dt*r),T=s.shot;let cutTo=fresh;
 /* the way the thing turns, smoothed, so a view by hand goes round a bend as calmly as a heavy camera would */
 const turn=tn(head-F.h);F.h=head;
 if(hand){if(!F.hand){F.hand=true;/* it begins from where the picture is now, and draws in to its own distance without a leap */
   const o=at(1),e=F.last??cam.position,u=e.x-o[0],v=e.y-o[1],w=e.z-o[2],l=hypot(u,v,w)||1;ST.yaw=F.yaw=atan2(u,w);ST.pitch=F.pit=max(-.2,min(1.15,Math.asin(v/l)));F.d=min(l,s.dist*2.2);F.c=1;F.clear=F.goal=1;F.cv=F.dv=0;F.t=0;F.turn=0}
  F.turn+=(turn/max(dt,.004)-F.turn)*E(2.2);ST.yaw+=F.turn*dt;ST.pitch=max(-.2,min(1.15,ST.pitch));F.yaw=ST.yaw;F.pit=ST.pitch;{const w=2.6;F.dv+=(w*w*(s.dist*ST.zoom-F.d)-2*w*F.dv)*dt;F.d+=F.dv*dt}F.c+=(1-F.c)*E(2.6);film(false)}
 else if(T){if(F.hand||F.id!==T.id)cutTo=true;F.hand=false;F.id=T.id;film(true)}
 else{const[yw,pt,D,c]=s.look(head),k=fresh||F.hand?1:E(s.soft??1.5);F.hand=false;if(k===1){F.yaw=yw;F.pit=pt;F.d=D;F.c=c}else{F.yaw+=tn(yw-F.yaw)*k;F.pit+=(pt-F.pit)*k;F.d+=(D-F.d)*k;F.c+=(c-F.c)*k}film(true)}
 if(!hand&&T){/* a take of the film */T.at(want,aim,at);if(cutTo)F.aim=aim.clone();else F.aim.lerp(aim,T.stiff?1:E(9));mid.copy(F.aim);
  const f=T.fov?T.fov(want.distanceTo(mid)):0,g=f?f*(cam.aspect<1?1.3:1):lensOf(cam);F.fov=cutTo?g:F.fov+(g-F.fov)*E(3);setFov(cam,F.fov)}
 else{const[tx,ty,tz]=at(F.c),cp=cos(F.pit),dx=sin(F.yaw)*cp,dy=sin(F.pit),dz=cos(F.yaw)*cp;
  /* houses in the way: closer, early enough because it also asks for the place where the thing will be in a moment. What only flits by does not count */
  F.t-=dt;if(F.t<=0||fresh){F.t=.12;const v=s.v??0,b=x[0];pick(tx,ty,tz,F.d+26);let g=1;for(const q of v>3?[0,.45,.9]:[0]){const X=tx+sin(b.a)*v*q,Z=tz+cos(b.a)*v*q,h=castFar(X+dx*4,ty+1+dy*4,Z+dz*4,dx,dy,dz,F.d-4);if(h<Infinity)g=min(g,max((s.near??8)/F.d,(h+2.8)/F.d))}F.goal=min(1,g)}
  /* like a weight on a spring: it starts and ends softly */if(fresh){F.clear=F.goal;F.cv=0}else{const w=F.goal<F.clear?3.4:1.5,n=Math.ceil(dt/.02);for(let i=0;i<n;i++){const h=dt/n;F.cv+=(w*w*(F.goal-F.clear)-2*w*F.cv)*h;F.clear+=F.cv*h}F.clear=max(.3,min(1.02,F.clear))}const R=F.d*F.clear;mid.set(tx,ty,tz);want.set(tx+dx*R,ty+1+dy*R,tz+dz*R);setFov(cam,lensOf(cam))}
 const d=domeAt(want.x,want.z),fl=d?mid.y>d.y-2?d.y+1.2:-1e9:raw(want.x,want.z)+2.5;if(want.y<fl)want.y=fl;
 (F.last??=V()).copy(want);cam.position.copy(want);cam.lookAt(mid);if(cam.near<.5){cam.near=.5;cam.updateProjectionMatrix()}};
