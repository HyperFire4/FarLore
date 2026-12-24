/* Swinging on two ropes. Hold the button: each wrist throws a hook to its own side, the ropes reel in and carry him along the arc.
   A rope that has done its work is let go and the next one is thrown, for as long as the button is held. Let go of it and he flies on.
   He moves through the ordinary walking code (collisions, landing, water): this only decides his speed. */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {sin,cos,abs,min,max,hypot,atan2,mix,ss,V,PI} from '../world/palette.js';
import {S as SCENE} from '../world/ink.js';
import {H} from '../world/land.js';
import {A} from '../world/region.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';
import {lookRound,castFar} from '../world/collide.js';
import {floorY} from '../world/walk.js';
import {puff} from '../world/dust.js';

/* in the giants' city everything stands further apart, so the ropes are longer and he is faster */
const big=()=>A.id==='giants',RANGE=()=>big()?150:74,CAP=()=>big()?46:31;
const FLY=()=>big()?320:170;/* speed of the hook, metres a second */
const rope=side=>({side,st:'idle',a:V(0,0,0),L:0,d:0,t:0,h:V(0,0,0)});
export const SW={on:false,want:false,ropes:[rope(1),rope(-1)],v:V(0,0,0),cool:0,t:0,none:0,kick:0,tilt:V(0,1,0),flew:0};
const [LEFT,RIGHT]=SW.ropes,held=()=>SW.ropes.filter(r=>r.st==='hold');
const u=V(0,0,0),w=V(0,0,0),chest=V(0,0,0),up=V(0,1,0);

/* ---- where to hook on ---- */
const AZ=[.42,.75,.18,1.1],EL=[.62,.92,.38,.2,1.25];
/* the slope of a valley or a cliff is not a body, so feel along the ground */
const cliff=(x,y,z,dx,dy,dz,len)=>{for(let d=10;d<len;d+=4)if(H(x+dx*d,z+dz*d)>y+dy*d)return d;return Infinity};
const seek=(side,head)=>{const x=P.x,y=P.y+1.4,z=P.z,R=RANGE(),good=R*.44;let best=-1e9,hit=null;
  for(const el of EL)for(const az of AZ){const a=head-side*az*-1,c=cos(el),dx=sin(a)*c,dy=sin(el),dz=cos(a)*c;let d=castFar(x,y,z,dx,dy,dz,R);if(d===Infinity&&el<.7)d=cliff(x,y,z,dx,dy,dz,R);if(d===Infinity||d<7||d*dy<4)continue;
    const score=min(d*dy,R*.42)*1.1-abs(d-good)*.35-az*6;if(score>best){best=score;hit=[x+dx*d,y+dy*d,z+dz*d,d]}}
  return hit};
const throwRope=(r,head)=>{const h=seek(r.side,head);if(!h)return false;r.st='fly';r.a.set(h[0],h[1],h[2]);r.d=h[3];r.t=0;return true};
const drop=r=>{if(r.st==='hold'||r.st==='fly'){r.st='back';r.t=0}};

/* which way he wants to go: where the camera looks, bent by the stick */
const heading=(mx,mz,m)=>m>.05?atan2(mx,mz):atan2(-sin(ST.yaw),-cos(ST.yaw));

export const press=()=>{if(P.edge||P.sit||P.climb||P.ride)return;SW.want=true;SW.cool=0;SW.none=0};
export const release=()=>{SW.want=false};
export const reset=()=>{SW.on=SW.want=false;P.swing=null;P.flip=0;for(const r of SW.ropes)r.st='idle'};
/* off the ropes. boost: how much he kicks himself up */
const leave=boost=>{SW.on=false;P.swing=null;for(const r of SW.ropes)drop(r);if(!P.gr){P.vy=min(P.vy+boost,big()?27:19);P.fling=1;P.airT=.05;if(P.vy>4.5&&P.v>7)P.flip=1}};
export const hop=()=>{if(!SW.on)return false;SW.want=false;leave(7);return true};

export const move=(dt,mx,mz,m)=>{const v=SW.v;SW.cool-=dt;
  if(!SW.on){if(!SW.want||P.act||P.edge||P.climb||P.sit)return false;
    if(SW.cool>0)return false;lookRound(P.x,P.y,P.z,RANGE());const head=heading(mx,mz,m),a=throwRope(LEFT,head),b=throwRope(RIGHT,head);
    if(!a&&!b){SW.cool=.22;if(!SW.none++)ST.onNoHook?.();return false}
    SW.on=true;SW.t=0;SW.miss=0;v.set(sin(ST.mdir)*P.v,P.vy,cos(ST.mdir)*P.v);if(P.gl)P.gl=false;if(P.gr){P.gr=false;P.swim=false;P.y+=.05;v.y=9.5}P.turn=P.roll=null;P.flip=0;SW.lx=P.x;SW.lz=P.z}
  else if(!SW.want){leave(v.y>0?2.5:0);return false}
  else if(P.gr||P.swim){SW.on=false;SW.cool=.18;P.swing=null;for(const r of SW.ropes)drop(r);return false}
  else{/* the walking code has moved him since. If something stood in the way he kicks off it and goes up */
    v.y=P.vy;const sp=hypot(v.x,v.z),got=hypot(P.x-SW.lx,P.z-SW.lz)/max(SW.dt,1e-3);if(got<1.2&&sp<=3&&SW.t>.4&&SW.kickT<=0&&!SW.ropes.some(r=>r.st==='hold')){/* face to a wall with nothing in reach: up it */v.y=max(v.y,11);SW.kickT=.35}
    if(sp>3&&got<sp*.5&&SW.dt>.004){const k=max(got/sp,.25);/* on which side of him the wall is: 1 left, -1 right */{const ex=v.x*SW.dt-(P.x-SW.lx),ez=v.z*SW.dt-(P.z-SW.lz);SW.wside=ex*cos(P.a)-ez*sin(P.a)>0?1:-1}v.x*=k;v.z*=k;v.y=max(v.y,min(15,5+sp*.45));if(SW.kickT<=0){puff(P.x+sin(ST.mdir)*.4,P.y+.6,P.z+cos(ST.mdir)*.4,0,1,0,.16,.4);SW.kickT=.3}}}
  SW.t+=dt;SW.dt=dt;SW.kickT=(SW.kickT||0)-dt;const head=heading(mx,mz,m),fx=sin(head),fz=cos(head),cap=CAP();chest.set(P.x,P.y+1.4,P.z);
  /* hooks in the air, and ropes that have done their work */
  let n=0;const hs=hypot(v.x,v.z)||1;
  for(const r of SW.ropes){if(r.st==='fly'&&(r.t+=dt)*FLY()>=r.d){r.st='hold';r.t=0;r.L=r.a.distanceTo(chest);puff(r.a.x,r.a.y,r.a.z,0,.6,0,big()?.5:.26,.4)}
    if(r.st!=='hold')continue;r.t+=dt;u.copy(r.a).sub(chest);const d=u.length(),ahead=(u.x*v.x+u.z*v.z)/(hs*d);
    if(d<5||r.t>.35&&(ahead<-.30||u.y<d*.12)||r.t>4){drop(r);if(v.y>-2)v.y+=1.6;continue}n++}
  /* the camera's way, and a push from the small gas jets of the guns */
  const push=(n?17:7)*(m>.05?1:.75);v.x+=fx*push*dt;v.z+=fz*push*dt;
  /* the speed turns towards where he looks, so he can take corners */
  {const k=1-Math.exp(-dt*(n?1.5:.8)),s=hypot(v.x,v.z);v.x+=(fx*s-v.x)*k;v.z+=(fz*s-v.z)*k}
  v.y+=(n?6:2)*dt;/* the walking code takes 24 a second off again */
  for(let i=0;i<2;i++)for(const r of SW.ropes){if(r.st!=='hold')continue;u.copy(r.a).sub(chest);const d=u.length();u.divideScalar(d);if(!i)r.L=max(4.5,min(r.L,d)-dt*(5+cap*.16));const need=min(cap*.8,(d-r.L)*7+3),vr=v.dot(u);if(vr<need)v.addScaledVector(u,(need-vr)*(n>1?.6:1)*min(1,dt*13))}
  /* never into the street: he skims over it */
  const h=P.y-max(floorY(P.x,P.z,P.y,.5),A.WATERLINE??-1e9);if(h<2.2&&v.y<0)v.y+=(-v.y+(2.2-h)*3)*min(1,dt*12);
  const s=v.length();if(s>cap)v.multiplyScalar(mix(1,cap/s,min(1,dt*6)));
  if(!n&&!SW.ropes.some(r=>r.st==='fly')){SW.miss+=dt;if(SW.miss>.10&&SW.cool<=0){SW.cool=.12;lookRound(P.x,P.y,P.z,RANGE());const a=throwRope(LEFT,head),b=throwRope(RIGHT,head);if(a||b)SW.miss=0}}else SW.miss=0;
  P.v=hypot(v.x,v.z);P.vy=v.y;ST.mdir=atan2(v.x,v.z);{const d=atan2(sin(ST.mdir-P.a),cos(ST.mdir-P.a));P.a+=d*min(1,dt*9)}
  SW.lx=P.x;SW.lz=P.z;P.gr=false;P.airT=max(P.airT||0,.1);
  SW.kick+=(ss(-3,9,v.y)-SW.kick)*min(1,dt*5);
  /* his body lies along the pull of the ropes and leans into the way he flies */
  w.set(0,.75,0);for(const r of SW.ropes)if(r.st==='hold')w.addScaledVector(u.copy(r.a).sub(chest).normalize(),.55);w.addScaledVector(u.set(v.x,0,v.z),.012);w.normalize();SW.tilt.lerp(w,min(1,dt*6)).normalize();
  P.swing=SW;return true};

/* ---- for the animation: lean and hands, as seen from him ---- */
const local=(o,v)=>{const s=sin(P.a),c=cos(P.a),x=v.x*c-v.z*s,z=v.x*s+v.z*c;return o.set(x,v.y,z)};
const tl=V(0,1,0);export const tilt=()=>local(tl,SW.tilt);
/* hand s (0 left, 1 right) reaches for its hook. Returns how much */
const hw=[0,0];export const hand=(s,shoulder,out)=>{const r=SW.ropes[s],on=r.st==='hold'||r.st==='fly';hw[s]+=((on?1:0)-hw[s])*.2;if(hw[s]<.02)return 0;local(out,u.copy(r.a).sub(chest).normalize());out.multiplyScalar(53).add(shoulder);return hw[s]};

/* ---- drawing the two ropes: a flat strip that always faces the camera, with a hook at the end ---- */
const SEG=18,N=(SEG+1)*2,g=new T.BufferGeometry(),pos=new Float32Array(N*2*3),ix=[];for(let r=0;r<2;r++)for(let i=0;i<SEG;i++){const a=r*N+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(ix);
const cable=new T.Mesh(g,new T.MeshBasicMaterial({color:'#14141f',side:T.DoubleSide}));cable.frustumCulled=false;cable.visible=false;
const hookG=new T.ConeGeometry(.5,1.6,4),hooks=[0,1].map(()=>{const m=new T.Mesh(hookG,new T.MeshBasicMaterial({color:'#14141f'}));m.visible=false;return m});
export const ropeParts=[cable,...hooks];
const muz=V(0,0,0),tip=V(0,0,0),side=V(0,0,0),view=V(0,0,0),pt=V(0,0,0);
/* where the barrel of a gun ends, in the world */
const FORE=[bi('LeftForeArm'),bi('RightForeArm')],BAR=[V(82,154.4,-7),V(-82,154.4,-7)].map((p,s)=>p.sub(BP[FORE[s]]).applyQuaternion(BQ[FORE[s]].clone().invert()));
export const muzzle=(s,o)=>{const i=FORE[s],sa=sin(P.a),ca=cos(P.a);o.copy(BAR[s]).applyQuaternion(MQ[i]).add(MP[i]);return o.set(P.x+(o.x*ca+o.z*sa)*HS,P.y+o.y*HS,P.z+(o.z*ca-o.x*sa)*HS)};
export const drawRopes=(dt,cam)=>{let any=false;SW.ropes.forEach((r,s)=>{const hk=hooks[s];let k=0,slack=0;
    if(r.st==='fly'){k=min(1,r.t*FLY()/max(1,r.d));slack=1}else if(r.st==='hold'){k=1;slack=max(0,1-r.t*5)}else if(r.st==='back'){r.t+=dt;k=1-r.t/.28;slack=1;if(k<=0){r.st='idle';k=0}}
    const o0=s*N*3;if(k<=0){pos.fill(0,o0,o0+N*3);hk.visible=false;return}any=true;muzzle(s,muz);tip.copy(r.a).sub(muz).multiplyScalar(k).add(muz);r.h.copy(tip);
    const len=muz.distanceTo(tip);u.copy(tip).sub(muz).normalize();w.crossVectors(u,up).normalize();
    for(let i=0;i<=SEG;i++){const t=i/SEG,b=sin(t*PI),wave=sin(t*17-ST.time*46)*b*slack*min(1.1,len*.03);pt.copy(muz).lerp(tip,t);pt.addScaledVector(w,wave);pt.y+=cos(t*13-ST.time*41)*b*slack*min(.8,len*.02)-b*slack*len*.02;
      view.copy(cam.position).sub(pt);const d=view.length();side.crossVectors(u,view).normalize().multiplyScalar(max(.013,d*.0011));for(const j of[1,-1]){const q=o0+(i*2+(j<0?1:0))*3;pos[q]=pt.x+side.x*j;pos[q+1]=pt.y+side.y*j;pos[q+2]=pt.z+side.z*j}}
    hk.visible=true;hk.position.copy(tip);hk.quaternion.setFromUnitVectors(up,u);hk.scale.setScalar(.22+cam.position.distanceTo(tip)*.004)});
  cable.visible=any;if(any)g.attributes.position.needsUpdate=true};
