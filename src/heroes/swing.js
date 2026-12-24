/* Swinging on two ropes. Hold the button: each wrist throws a hook to its own side, the ropes reel in and carry him along the arc.
   A rope that has done its work is let go and the next one is thrown, for as long as the button is held. Let go of it and he flies on.
   He moves through the ordinary walking code (collisions, landing, water): this only decides his speed. */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {sin,cos,abs,min,max,hypot,atan2,mix,ss,V,PI} from '../world/palette.js';
import {S as SCENE} from '../world/ink.js';
import {H} from '../world/land.js';
import {A} from '../world/region.js';
import {HS,bi,BP,BQ,WHO} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';
import {lookRound,castFar,wallAt} from '../world/collide.js';
import {floorY} from '../world/walk.js';
import {puff} from '../world/dust.js';

/* in the giants' city everything stands further apart, so the ropes are longer and he is faster */
const big=()=>A.id==='giants';export const RANGE=()=>big()?270:120;const CAP=()=>big()?46:31;
const FLY=()=>big()?570:276;/* speed of the hook, metres a second */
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
const throwRope=(r,head)=>{const h=seek(r.side,head);if(!h)return false;r.st='fly';r.a.set(h[0],h[1],h[2]);r.d=h[3];r.t=0;r.aim=false;return true};
const drop=r=>{if(r.st==='hold'||r.st==='fly'){r.st='back';r.t=0}};

/* ---- walls ----
   He runs along a wall, or straight up it, with his feet on the stone and his body leaning out from it. GAP is how far his middle stays
   away from the wall, n the way the wall faces, f the way he runs on it */
const GAP=.66;export const WALL={on:false,t:0,lost:0,cool:0,puff:0,d:GAP,n:V(0,0,1),f:V(0,0,1)};
/* the nearest wall that way, felt at his chest and at his knees */
const feel=(dx,dz,len)=>{let b=null;for(const y of[1.15,.5]){const h=wallAt(P.x,P.y+y,P.z,dx,dz,len);if(h){h.d*=-(h.n.x*dx+h.n.z*dz);if(!b||h.d<b.d)b=h}}return b};
const start=h=>{const v=SW.v,n=h.n,hs=hypot(v.x,v.z),into=max(0,-(v.x*n.x+v.z*n.z)),side=v.x*-n.z+v.z*n.x;Object.assign(WALL,{on:true,t:0,lost:0,puff:0,d:h.d});WALL.n.copy(n);
  /* what he brings along goes up the wall, or along it when he comes in at an angle */
  v.y=max(v.y,min(14,2.5+into*.55));const g=(side<0?-1:1)*into*(into<hs*.9?.35:0);v.x+=-n.z*g;v.z+=n.x*g;if(abs(side)<3)WALL.f.set(0,1,0);else WALL.f.set(-n.z*side,v.y,n.x*side).normalize()};
/* the slope of a cliff is ground, not a body: take the way it faces from the ground itself */
const bank=()=>{const x=P.x,z=P.z,gx=H(x+1,z)-H(x-1,z),gz=H(x,z+1)-H(x,z-1),l=hypot(gx,gz);if(l>3.4&&H(x-gx/l*1.2,z-gz/l*1.2)<P.y+.5&&H(x+gx/l*1.2,z+gz/l*1.2)>P.y+1){start({d:GAP,n:V(-gx/l,0,-gz/l)});WALL.lost=-.25}};
/* off the wall: out by a, up by b */
const kick=(a,b)=>{const v=SW.v,n=WALL.n;WALL.on=false;WALL.cool=.45;v.x+=n.x*a;v.z+=n.z*a;v.y=max(v.y,b);puff(P.x-n.x*.5,P.y+.4,P.z-n.z*.5,n.x,.8,n.z,.16,.4)};
const onWall=(dt,fx,fz)=>{const v=SW.v,W=WALL,n=W.n;
  if(!W.on){const hs=hypot(v.x,v.z);if(W.cool>0||hs<4)return;const h=feel(v.x/hs,v.z/hs,1+hs*.16);if(!h)return;const into=-(v.x*h.n.x+v.z*h.n.z);if(h.d<GAP+.1+into*.055)start(h);else return}
  W.t+=dt;const h=feel(-n.x,-n.z,max(1.7,W.d+1.2)),s=hypot(v.x,v.z);if(h&&(h.d<1.5||W.t<.25)){W.lost=min(W.lost,0);W.d=h.d;n.lerp(h.n,1-Math.exp(-dt*14)).normalize()}else if((W.lost+=dt)>.09){/* over the edge, or past the corner */W.on=false;W.cool=.12;if(v.y>3){v.x-=n.x*4;v.z-=n.z*4;v.y+=1.5}return}
  if(s>3){/* a corner ahead of him: on to the next wall */const c=feel(v.x/s,v.z/s,.7+s*.09);if(c&&c.n.dot(n)<.8&&c.d<GAP+.15+s*.06){start(c);return}}
  if(W.t>1.5||W.t>.3&&fx*n.x+fz*n.z>.35){kick(8,6.5);return}
  const vn=v.x*n.x+v.z*n.z,want=max(-22,min(6,(GAP-W.d)*(W.d>GAP?16:10)))-vn;v.x+=n.x*want;v.z+=n.z*want;
  const side=v.x*-n.z+v.z*n.x;v.y+=(W.t<.9?15:4)*dt;if(abs(side)<5&&W.t<1.2)v.y=max(v.y,9);
  u.set(-n.z*side,max(v.y,-abs(side)*.4),n.x*side).normalize();W.f.lerp(u,1-Math.exp(-dt*10)).normalize();
  if((W.puff-=dt)<0){W.puff=.13;puff(P.x-n.x*W.d*.9,P.y+.35,P.z-n.z*W.d*.9,n.x*.8,-.3,n.z*.8,.07,.35)}};
/* for the animation: how he stands on the wall, as seen from him, and how far his hips are out from him (centimetres). h: height of his hips over his feet */
const X=V(0,0,0),Yv=V(0,0,0),Zv=V(0,0,0),M=new T.Matrix4();
export const wallPose=(q,o,h)=>{const n=WALL.n;local(Zv,WALL.f);local(Yv,u.set(n.x*.84,.55,n.z*.84));Yv.addScaledVector(Zv,-Yv.dot(Zv)).normalize();X.crossVectors(Yv,Zv);q.setFromRotationMatrix(M.makeBasis(X,Yv,Zv));local(o,n);const k=Yv.dot(o)*h-min(WALL.d,1.2)/HS;o.multiplyScalar(k);return q};

/* ---- aiming ----
   He finds his own hooks as long as the button is held. But when he looks up at something in reach, a ring shows it, and the next press
   throws both hooks right there */
const AIM={ok:false,p:V(0,0,0),d:0,n:0},eye=V(0,0,0),dir=V(0,0,0),sx=V(0,0,0),sy=V(0,0,0),ray=V(0,0,0),SPREAD=[.025,.055,.09];let aimed=false;
const reachable=(cam,dx,dy)=>{ray.copy(dir).addScaledVector(sx,dx).addScaledVector(sy,dy).normalize();if(ray.y<.06)return false;
  /* from the eye, but only what lies beyond him */
  const t0=max(0,u.set(P.x,P.y+1.4,P.z).sub(eye).dot(ray)),R=RANGE(),x=eye.x+ray.x*t0,y=eye.y+ray.y*t0,z=eye.z+ray.z*t0;let d=castFar(x,y,z,ray.x,ray.y,ray.z,R);if(d===Infinity)d=cliff(x,y,z,ray.x,ray.y,ray.z,R);if(d===Infinity)return false;
  /* and then as the hook flies, from his own hands */
  w.set(x,y,z).addScaledVector(ray,d);u.set(P.x,P.y+1.4,P.z);ray.copy(w).sub(u);const l=ray.length();ray.divideScalar(l);const f=castFar(u.x,u.y,u.z,ray.x,ray.y,ray.z,l+.5),D=min(l,f);if(D<8||D>R||D*ray.y<3)return false;
  AIM.p.copy(u).addScaledVector(ray,D);AIM.d=D;return true};
export const aimView=cam=>{const on=ST.mode==='play'&&!ST.open&&!P.gl&&!P.ride&&!P.sit&&!P.climb;AIM.n++;
  if(!on)AIM.ok=false;else{cam.getWorldDirection(dir);cam.getWorldPosition(eye);if(dir.y<.13)AIM.ok=false;else if(AIM.n%2){if(AIM.n%12===1)lookRound(P.x,P.y,P.z,RANGE()+8);
    /* straight ahead first; when that is empty air, a little round about */
    let ok=reachable(cam,0,0);if(!ok&&AIM.n%4===1){sx.set(-dir.z,0,dir.x).normalize();sy.crossVectors(sx,dir);for(const r of SPREAD){for(let i=0;i<6&&!ok;i++)ok=reachable(cam,cos(i*PI/3)*r,sin(i*PI/3)*r);if(ok)break}AIM.ok=ok}else if(ok)AIM.ok=true}}
  mark.visible=AIM.ok&&!ST.cine;if(mark.visible){mark.position.copy(AIM.p);mark.quaternion.copy(cam.quaternion);mark.scale.setScalar(eye.distanceTo(AIM.p)*.03*cam.fov/56)}};
/* both hooks to the ring, a hand's width apart */
const throwAimed=()=>{if(!AIM.ok||!aimed)return false;const l=hypot(dir.x,dir.z)||1;for(const r of SW.ropes){r.st='fly';r.a.copy(AIM.p);r.a.x+=dir.z/l*.3*r.side;r.a.z-=dir.x/l*.3*r.side;r.d=AIM.d;r.t=0;r.aim=true}return true};

/* which way he wants to go: where the camera looks, bent by the stick */
const heading=(mx,mz,m)=>m>.05?atan2(mx,mz):atan2(-sin(ST.yaw),-cos(ST.yaw));

export const press=()=>{if(P.edge||P.sit||P.climb||P.ride)return;SW.want=aimed=true;SW.cool=0;SW.none=0};
export const release=()=>{SW.want=false};
export const reset=()=>{SW.on=SW.want=WALL.on=false;P.swing=null;P.flip=0;for(const r of SW.ropes)r.st='idle'};
/* off the ropes. boost: how much he kicks himself up */
const leave=boost=>{SW.on=WALL.on=false;P.swing=null;for(const r of SW.ropes)drop(r);if(!P.gr){P.vy=min(P.vy+boost,big()?27:19);P.fling=1;P.airT=.05;if(P.vy>4.5&&P.v>7&&!ST.FPV)P.flip=1}};
export const hop=()=>{if(!SW.on)return false;SW.want=false;leave(7);return true};

export const move=(dt,mx,mz,m)=>{const v=SW.v;SW.cool-=dt;
  if(!SW.on){if(!SW.want||P.act||P.edge||P.climb||P.sit)return false;
    if(SW.cool>0)return false;lookRound(P.x,P.y,P.z,RANGE());const head=heading(mx,mz,m),both=throwAimed(),a=both||throwRope(LEFT,head),b=both||throwRope(RIGHT,head);aimed=false;
    if(!a&&!b){SW.cool=.22;if(!SW.none++)ST.onNoHook?.();return false}
    SW.on=true;WALL.on=false;SW.t=0;SW.miss=0;v.set(sin(ST.mdir)*P.v,P.vy,cos(ST.mdir)*P.v);if(P.gl)P.gl=false;if(P.gr){P.gr=false;P.swim=false;P.y+=.05;v.y=9.5}P.turn=P.roll=null;P.flip=0;SW.lx=P.x;SW.lz=P.z}
  else if(!SW.want){leave(v.y>0?2.5:0);return false}
  else if(P.gr||P.swim){SW.on=WALL.on=false;SW.cool=.18;P.swing=null;for(const r of SW.ropes)drop(r);return false}
  else{/* the walking code has moved him since. If something stood in the way he climbs over it */
    const lift=v.y;v.y=P.vy;const sp=hypot(v.x,v.z),got=hypot(P.x-SW.lx,P.z-SW.lz)/max(SW.dt,1e-3);
    if(lift>2&&P.vy<=.01&&(WALL.on||WALL.near>0)){kick(9,1);WALL.cool=.7}/* the eaves are over his head: out from under them */
    else if(got<1.2&&sp<=3&&SW.t>.4&&!WALL.on&&WALL.cool<=0&&!SW.ropes.some(r=>r.st==='hold')){/* face to a wall with nothing in reach: up it */const a=heading(mx,mz,m),h=feel(sin(a),cos(a),1.6);if(h)start(h);v.y=max(v.y,11)}
    if(sp>3&&got<sp*.5&&SW.dt>.004){const k=max(got/sp,.25);v.x*=k;v.z*=k;v.y=max(v.y,min(15,5+sp*.45));if(!WALL.on&&WALL.cool<=0)bank()}}
  SW.t+=dt;SW.dt=dt;WALL.cool-=dt;WALL.near=WALL.on?.5:(WALL.near||0)-dt;const head=heading(mx,mz,m),fx=sin(head),fz=cos(head),cap=CAP();chest.set(P.x,P.y+1.4,P.z);
  /* hooks in the air, and ropes that have done their work */
  let n=0;const hs=hypot(v.x,v.z)||1;
  for(const r of SW.ropes){if(r.st==='fly'&&(r.t+=dt)*FLY()>=r.d){r.st='hold';r.t=0;r.L=r.a.distanceTo(chest);puff(r.a.x,r.a.y,r.a.z,0,.6,0,big()?.5:.26,.4)}
    if(r.st!=='hold')continue;r.t+=dt;u.copy(r.a).sub(chest);const d=u.length(),ahead=(u.x*v.x+u.z*v.z)/(hs*d);
    if(d<5||r.t>.35&&(ahead<-.30||!r.aim&&u.y<d*.12)||r.t>(r.aim?7:4)){drop(r);if(v.y>-2)v.y+=1.6;continue}n++}
  /* the camera's way, and a push from the small gas jets of the guns */
  const zip=SW.ropes.find(r=>r.aim&&r.st==='hold'),push=(zip?0:n?17:7)*(m>.05?1:.75);
  /* aimed: straight to the ring, with no swing out of the way */
  if(zip){u.copy(zip.a).sub(chest).normalize();const a=v.dot(u),k=1-Math.exp(-dt*2.6);v.multiplyScalar(1-k).addScaledVector(u,a*k+30*dt);v.y+=16*dt}
v.x+=fx*push*dt;v.z+=fz*push*dt;
  /* the speed turns towards where he looks, so he can take corners */
  if(!WALL.on&&!zip){const k=1-Math.exp(-dt*(n?1.5:.8)),s=hypot(v.x,v.z);v.x+=(fx*s-v.x)*k;v.z+=(fz*s-v.z)*k}
  v.y+=(n?6:2)*dt;/* the walking code takes 24 a second off again */
  for(let i=0;i<2;i++)for(const r of SW.ropes){if(r.st!=='hold')continue;u.copy(r.a).sub(chest);const d=u.length();u.divideScalar(d);if(!i)r.L=max(4.5,min(r.L,d)-dt*(5+cap*.16)*(r.aim?1.7:1));const need=min(cap*.8,(d-r.L)*7+3),vr=v.dot(u);if(vr<need)v.addScaledVector(u,(need-vr)*(n>1?.6:1)*min(1,dt*13))}
  /* never into the street: he skims over it */
  const h=P.y-max(floorY(P.x,P.z,P.y,.5),A.WATERLINE??-1e9);if(h<2.2&&v.y<0)v.y+=(-v.y+(2.2-h)*3)*min(1,dt*12);
  const s=v.length();if(s>cap)v.multiplyScalar(mix(1,cap/s,min(1,dt*6)));
  onWall(dt,fx,fz);
  if(!n&&!SW.ropes.some(r=>r.st==='fly')){SW.miss+=dt;if(SW.miss>.10&&SW.cool<=0){SW.cool=.12;lookRound(P.x,P.y,P.z,RANGE());const a=throwRope(LEFT,head),b=throwRope(RIGHT,head);if(a||b)SW.miss=0}}else SW.miss=0;
  P.v=hypot(v.x,v.z);P.vy=v.y;ST.mdir=atan2(v.x,v.z);{/* seen through his own eyes, his body faces where he looks */const f=WALL.f,n=WALL.n,k=.9*max(0,f.y),to=ST.FPV?ST.yaw+PI:WALL.on?atan2(f.x-n.x*k,f.z-n.z*k):ST.mdir,d=atan2(sin(to-P.a),cos(to-P.a));P.a+=d*min(1,dt*(ST.FPV?18:9))}
  SW.lx=P.x;SW.lz=P.z;P.gr=false;P.airT=max(P.airT||0,.1);
  SW.kick+=(ss(-3,9,v.y)-SW.kick)*min(1,dt*5);
  /* his body lies along the pull of the ropes and leans into the way he flies */
  w.set(0,.75,0);for(const r of SW.ropes)if(r.st==='hold')w.addScaledVector(u.copy(r.a).sub(chest).normalize(),.55);w.addScaledVector(u.set(v.x,0,v.z),.012);w.normalize();if(ST.FPV)w.lerp(up,.8).normalize();SW.tilt.lerp(w,min(1,dt*6)).normalize();
  P.swing=SW;return true};

/* ---- for the animation: lean and hands, as seen from him ---- */
const local=(o,v)=>{const s=sin(P.a),c=cos(P.a),x=v.x*c-v.z*s,z=v.x*s+v.z*c;return o.set(x,v.y,z)};
const tl=V(0,1,0);export const tilt=()=>local(tl,SW.tilt);
/* hand s (0 left, 1 right) reaches for its hook. Returns how much */
/* in first person the arms stay at the sides of the picture, stretched out ahead */
const hw=[0,0],eyeH=[0,0];export const hand=(s,shoulder,out)=>{const r=SW.ropes[s],on=r.st==='hold'||r.st==='fly'||ST.FPV&&P.swing;hw[s]+=((on?1:0)-hw[s])*.2;if(hw[s]<.02)return 0;if(ST.FPV){eyeH[s]+=((r.st==='hold'?1:0)-eyeH[s])*.12;out.set((s?-1:1)*32,134+11*eyeH[s],49);return hw[s]}local(out,u.copy(r.a).sub(chest).normalize());out.multiplyScalar(53).add(shoulder);return hw[s]};

/* ---- drawing the two ropes: a flat strip that always faces the camera, with a hook at the end ---- */
const SEG=18,N=(SEG+1)*2,g=new T.BufferGeometry(),pos=new Float32Array(N*2*3),ix=[];for(let r=0;r<2;r++)for(let i=0;i<SEG;i++){const a=r*N+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(ix);
const cable=new T.Mesh(g,new T.MeshBasicMaterial({color:'#14141f',side:T.DoubleSide}));cable.frustumCulled=false;cable.visible=false;
const hookG=new T.ConeGeometry(.5,1.6,4),hooks=[0,1].map(()=>{const m=new T.Mesh(hookG,new T.MeshBasicMaterial({color:'#14141f'}));m.visible=false;return m});
/* the ring that shows where the next hook would land: gold, with an ink line on both sides */
const mark=new T.Group();for(const[a,b,c]of[[.72,1.22,'#14141f'],[.84,1.1,'#ffd34d'],[0,.26,'#14141f'],[0,.17,'#ffd34d']]){const m=new T.Mesh(a?new T.RingGeometry(a,b,28):new T.CircleGeometry(b,14),new T.MeshBasicMaterial({color:c,depthTest:false,depthWrite:false,transparent:true,fog:false}));m.renderOrder=20+mark.children.length;mark.add(m)}mark.visible=false;
export const ropeParts=[cable,...hooks,mark];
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
