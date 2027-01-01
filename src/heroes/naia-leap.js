/* The trident leap. Hold the button and she takes aim, let go and the trident flies to the dot. She herself turns into water, runs after it
   through the air, and stands where it landed, in a splash. In a wall it stays stuck and she hangs from it, and can throw again from there.
   Into the open sky she may throw it twice before she has to touch something. Metres in the world, clips at 30 frames a second */
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V,calm} from '../world/palette.js';
import {cam} from '../world/ink.js';
import {A} from '../world/region.js';
import {H,WATER} from '../world/land.js';
import {HS,bi} from '../world/hero.js';
import {MP,twist} from '../world/animation.js';
import {cast,push,strike} from '../world/collide.js';
import {floorY} from '../world/walk.js';
import {AIM,aim} from '../fight/aim.js';
import * as I from '../fight/ink.js';
import * as W from './naia-water.js';
import {TRI,freeAt,turnChest} from './naia-hold.js';
import {MOVES} from './naia-moves.js';
import * as T from 'three';
const {rnd}=W;
/* on: aim, fly, land, hang. f: the frame of the throw. air: how many throws in a row ended in the open sky */
export const L={on:null,f:0,t:0,down:false,want:false,cool:0,air:0,cam:0,turn:0,busy:()=>false};
const far=()=>A.id==='giants'?RANGE2:46,RANGE2=108,BACK=.62,HANG=2.02,a=V(0,0,0),b=V(0,0,0),c=V(0,0,0),n=V(0,0,0),D={kind:null,p:V(0,0,0),n:V(0,0,0),hit:V(0,0,0),a:0};
const turn=(x,y,k)=>x+atan2(sin(y-x),cos(y-x))*k;
const able=()=>ST.mode==='play'&&!ST.open&&!P.sea&&!P.ride&&!P.sit&&!P.hide;
/* what would become of a throw at the dot: where she would stand, hang or float */
const sky=(R,o)=>{o.kind='air';o.p.copy(c).addScaledVector(AIM.dir,R);a.copy(AIM.p).sub(c);if(AIM.on)o.p.copy(c).addScaledVector(a.normalize(),R);o.hit.copy(o.p)};
const resolve=o=>{const h=AIM.on,R=far();c.set(P.x,P.y+1.4,P.z);const d=AIM.p.distanceTo(c);o.n.set(0,1,0);o.foe=null;
 if(!h||d>R)sky(Math.min(R,34+(R>50?40:0)),o);
 else if(h.kind==='foe'){const e=h.foe,x=e.x-P.x,z=e.z-P.z,l=hypot(x,z)||1,r=e.r+1.15;o.kind='land';o.foe=e;o.p.set(e.x-x/l*min(r,l),e.y,e.z-z/l*min(r,l));o.hit.copy(AIM.p);o.p.y=max(floorY(o.p.x,o.p.z,e.y+.8,.6),WATER(o.p.x,o.p.z))}
 else if(h.kind!=='wall'){o.kind='land';o.p.copy(AIM.p);o.hit.copy(AIM.p);o.p.y=max(floorY(o.p.x,o.p.z,AIM.p.y+.5,.5),WATER(o.p.x,o.p.z))}
 else{a.copy(AIM.p).addScaledVector(AIM.dir,-.7);const s=strike(a.x,a.y,a.z,AIM.dir.x,AIM.dir.y,AIM.dir.z,1.6);n.copy(s?s.n:AIM.dir).multiplyScalar(s?1:-1);const p=o.hit.copy(a).addScaledVector(AIM.dir,s?s.d:.7);
  if(n.y>.55){o.kind='land';o.p.copy(p);o.p.y=max(p.y-.1,floorY(p.x,p.z,p.y+.4,.5))}
  else if(n.y<-.5){o.kind='air';o.p.copy(p);o.p.y-=2.3}
  else{n.y=0;if(n.lengthSq()<.01)n.set(-AIM.dir.x,0,-AIM.dir.z);n.normalize();/* close below the edge of a roof or a ledge she comes out on top of it */const x=p.x-n.x*.6,z=p.z-n.z*.6,y=floorY(x,z,p.y+3.1,.1);
   if(y>p.y-.3&&y<p.y+3.2&&cast(x,y+.25,z,0,1,0,1.7)===Infinity){o.kind='land';o.p.set(x,y,z)}
   else{const g=max(H(p.x+n.x*BACK,p.z+n.z*BACK),WATER(p.x+n.x*BACK,p.z+n.z*BACK));o.n.copy(n);o.p.set(p.x+n.x*BACK,p.y-HANG,p.z+n.z*BACK);if(o.p.y<g+.3){o.kind='land';o.p.y=max(g,floorY(o.p.x,o.p.z,p.y,.2))}else o.kind='hang'}}}
 /* never out into the open sea, and not over the edge of the world */if(A.sea)for(let i=0;i<24&&A.sea(o.p.x,o.p.y+1,o.p.z);i++){o.kind='air';o.p.lerp(c,.08)}{const x=o.p.x,z=o.p.z;A.bound?.(o.p);if(hypot(o.p.x-x,o.p.z-z)>.5)o.kind='air'}
 o.a=atan2(o.kind==='hang'?-o.n.x:o.hit.x-P.x,o.kind==='hang'?-o.n.z:o.hit.z-P.z);return o};
const spent=()=>!P.gr&&L.on!=='hang'&&L.air>=2;
export const press=()=>{if(L.down)return true;if(!able()||L.busy()||L.cool>0)return false;if(spent()){ST.onSay?.('She has to touch something before she can throw again');L.cool=.5;return false}
 L.down=true;L.want=false;L.hung=L.on==='hang';if(L.on==='land')endLand();/* from a ledge, or while climbing, she throws at once */if(P.edge||P.climb){P.edge=P.climb=null;P.act=null;P.gr=false;aim(true,ST.time);resolve(D);launch();return true}
 P.roll=P.turn=null;if(!L.hung)P.act=null;P.charge=0;P.flip=0;L.on='aim';L.f=0;L.t=0;L.still=0;return true};
export const release=()=>{L.down=false;if(L.on==='aim')L.want=true};
export const cancel=()=>{L.go=false;if(L.on==='aim'){L.want=false;if(L.hung){L.on='hang';return}if(P.act?.n==='nthrow')P.act=null;L.on=null;TRI.drive=null}};
const FLY={t:0,d:.3,from:V(0,0,0),mid:V(0,0,0),to:V(0,0,0),tri:0,tip:V(0,0,0),len:1,gone:false},way=(u,o)=>{const w=1-u;return o.set(0,0,0).addScaledVector(FLY.from,w*w).addScaledVector(FLY.mid,2*u*w).addScaledVector(FLY.to,u*u)};
const launch=()=>{const t=TRI;L.on='fly';L.want=false;FLY.t=0;FLY.gone=false;FLY.tip.copy(t.tip);if(FLY.tip.distanceTo(P)>4||!t.k)FLY.tip.set(P.x,P.y+1.7,P.z);FLY.dir=D.hit.clone().sub(FLY.tip);FLY.dist=FLY.dir.length();FLY.dir.normalize();FLY.tri=max(.07,FLY.dist/135);FLY.from.set(P.x,P.y+1,P.z);FLY.to.copy(D.p);FLY.to.y+=1;FLY.len=max(.5,FLY.from.distanceTo(FLY.to));FLY.mid.copy(FLY.from).lerp(FLY.to,.5);FLY.mid.y+=min(3,FLY.len*.06);FLY.d=.17+FLY.len/170;
 t.free=true;t.held=false;t.drive=null;P.gl=false;P.leap=null;P.swim=false;L.air=D.kind==='air'?L.air+1:0;ST.onHit?.(.5);freeAt(FLY.tip,FLY.dir)};
/* where she was there is only water, and it runs after the trident */
const melt=()=>{FLY.gone=true;P.hide=true;P.act=null;a.set(P.x,P.y,P.z);W.splashOut(a,34,3.4,{h:1.75,r:.28,vx:FLY.dir.x*6,vz:FLY.dir.z*6,up:.7});W.ripple(P.x,P.y,P.z,1.3);FLY.s=W.stream({len:FLY.len,at:(u,o)=>{const w=1-u;o.set(0,0,0).addScaledVector(FLY.f,w*w).addScaledVector(FLY.m,2*u*w).addScaledVector(FLY.o,u*u)},long:9,w:.26,r:.34,step(){}});FLY.f=FLY.from.clone();FLY.m=FLY.mid.clone();FLY.o=FLY.to.clone()};
const flying=dt=>{const F=FLY;F.t+=dt;P.v=P.vy=0;P.gr=false;P.airT=0;P.a=turn(P.a,D.a,1-Math.exp(-dt*20));ST.mdir=P.a;
 {const k=min(1,F.t/F.tri);a.copy(F.tip).lerp(D.hit,k);if(k>=1&&!F.in){F.in=true;if(D.kind!=='air'){I.bit(D.hit.x,D.hit.y,D.hit.z,0,0,0,{k:5,s:.6,l:1,d:.14,g:0,r:0,w:0,grow:1,c:W.FOAM});W.splashOut(D.hit,8,4)}}if(k>=1&&D.kind!=='air')a.addScaledVector(F.dir,.32);freeAt(a,F.dir,k<1?F.t*22:0);if(k<1&&!calm)for(let i=0;i<2;i++)W.drop(a.x-F.dir.x*rnd(0,2),a.y-F.dir.y*rnd(0,2),a.z-F.dir.z*rnd(0,2),F.dir.x*9+rnd(-2,2),F.dir.y*9+rnd(-1,2),F.dir.z*9+rnd(-2,2),rnd(.03,.07),.4)}
 if(F.t<.07)return;if(!F.gone)melt();const u=min(1,(F.t-.07)/F.d),e=u<.5?mix(u,2*u*u,.55):mix(u,1-2*(1-u)**2,.55);F.s.head=e;way(e,b);P.x=b.x;P.y=b.y-1;P.z=b.z;
 if(!calm&&Math.random()<dt*70)W.drop(b.x+rnd(-.3,.3),b.y+rnd(-.3,.3),b.z+rnd(-.3,.3),F.dir.x*rnd(2,12),rnd(-1,3),F.dir.z*rnd(2,12),rnd(.04,.1));
 if(u>=1)arrive()};
const arrive=()=>{const k=D.kind;P.x=D.p.x;P.y=D.p.y;P.z=D.p.z;P.hide=false;FLY.in=false;TRI.free=false;TRI.held=true;TRI.k=1;L.cool=.16;P.a=D.a;ST.mdir=P.a;ST.onHit?.(.9);L.jolt=.09;
 if(k==='land'){P.gr=true;P.vy=0;push(P);const w=WATER(P.x,P.z),g=floorY(P.x,P.z,P.y+.3,.5),wet=g<w-1.1;P.y=wet?w-1.1:max(g,P.y-.6);P.swim=wet;W.splash(a.set(P.x,wet?w:P.y,P.z),1.15);if(wet){L.on=null;L.onLand?.(D);return}L.on='land';L.f=0;P.act={n:'nland',f:0,hl:.001,leg:1,x:0,y:0,z:0};TRI.drive={keys:MOVES.nland,f:0,in:.001};L.onLand?.(D)}
 else if(k==='hang'){L.on='hang';L.t=0;L.air=0;a.set(P.x,P.y+1.1,P.z);W.splashOut(a,26,4.5,{r:.4,vx:D.n.x*3,vz:D.n.z*3});W.crown(a,.5,.9,{nx:D.n.x*.8,nz:D.n.z*.8});P.act={n:'nhang',f:0,hl:.001,leg:0,loop:true,x:0,y:0,z:0};TRI.drive={keys:MOVES.nhang,f:0,in:.001}}
 else{L.on=null;P.gr=false;P.vy=5;P.v=max(7,min(13,FLY.len*.3));P.fling=1;a.set(P.x,P.y+.9,P.z);W.splashOut(a,30,5.5,{r:.3,vx:FLY.dir.x*5,vz:FLY.dir.z*5});W.crown(a,.35,.9,{wide:1})}};
const endLand=()=>{L.on=null;if(P.act?.n==='nland')P.act=null;TRI.drive=null};
/* whatever brings this to an end from outside */
export const quit=()=>{if(L.on==='fly')return;if(L.mine){L.mine=false;return}if(L.on){if(['nthrow','nland','nhang'].includes(P.act?.n))P.act=null;L.on=null;L.down=L.want=false;TRI.drive=null}};
export const reset=()=>{L.go=false;if(P.hide&&L.on==='fly')P.hide=false;if(P.act&&/^n(throw|land|hang)$/.test(P.act.n))P.act=null;Object.assign(L,{on:null,down:false,want:false,cool:0,air:0,cam:0,turn:0});FLY.in=false};
/* a jump: off the wall, or out of the crouch. true: nothing else is done */
export const hop=()=>{if(L.on==='fly')return true;if(L.on==='hang'||L.on==='aim'&&L.hung){L.on=null;L.down=L.want=false;TRI.drive=null;P.act=null;P.gr=false;P.vy=11.5;P.v=0;L.cool=.1;W.splashOut(a.set(P.x,P.y+.4,P.z),12,4);/* up along the wall, and a little away from it, so that she does not scrape */P.x+=D.n.x*.1;P.z+=D.n.z*.1;return true}if(L.on==='land')endLand();else cancel();return false};
/* the button that sits down lets go of the wall */
export const stow=()=>{if(L.on!=='hang'&&!(L.on==='aim'&&L.hung))return false;L.on=null;L.down=L.want=L.hung=false;TRI.drive=null;P.act=null;P.gr=false;P.vy=0;P.v=0;P.x+=D.n.x*.15;P.z+=D.n.z*.15;L.cool=.2;return true};
export const armed=()=>L.on==='hang';
export const aiming=()=>L.on==='aim'||L.on==='hang'&&L.down;
/* true: she is carried, the ordinary walking has to wait */
export const hold=dt=>{if(L.on==='fly'){flying(dt);L.mine=true;return true}L.mine=false;const hung=L.on==='hang'||L.on==='aim'&&L.hung;if(!hung)return false;if(P.ride){quit();return false}
 P.x=D.p.x;P.y=D.p.y+(calm?0:.02*sin(ST.time*1.7));P.z=D.p.z;P.v=P.vy=0;P.gr=false;P.airT=0;P.a=turn(P.a,atan2(-D.n.x,-D.n.z),1-Math.exp(-dt*18));ST.mdir=P.a;L.t+=dt;
 if(P.act){P.act.f=(P.act.f+dt*22)%60}if(L.on==='aim'){/* she throws it from where she hangs: swings free, and is water the next moment */aim(false,ST.time);if(L.want){aim(true,ST.time);resolve(D2);if(D2.p.distanceTo(D.p)<1.2){L.on='hang';L.want=false;L.mine=true;return true}Object.assign(D,{kind:D2.kind,a:D2.a,foe:D2.foe});D.p.copy(D2.p);D.n.copy(D2.n);D.hit.copy(D2.hit);launch()}}L.mine=true;return true},D2={p:V(0,0,0),n:V(0,0,0),hit:V(0,0,0)};
/* how she moves while she aims: slowly, to all sides, always facing the dot */
export const steer=(dt,mx,mz,m)=>{if(P.gr)L.air=0;
 if(L.on==='land'){const f=L.f=min(29,L.f+dt*(L.f<4?30:L.f<9?16:34));if(P.act?.n!=='nland'){L.on=null;TRI.drive=null;return false}P.act.f=f;TRI.drive.f=f;P.v*=Math.exp(-dt*12);if(f>=28.9||f>5&&m>.3||!P.gr)endLand();return true}
 if(L.on!=='aim'||L.hung)return false;if(P.edge||P.swim&&P.gr&&0||P.climb){cancel();return false}
 if(!L.go)L.f=min(12,L.f+dt*82);L.t+=dt;if(L.want&&L.f>=12)L.go=true;const top=m>.05?min(1,m)*(P.gr?2.9:max(4,P.v)):0;if(P.gr||m>.05)P.v+=(top-P.v)*min(1,dt*(P.gr?10:1.5));if(m>.05)ST.mdir=P.v<.6?atan2(mx,mz):turn(ST.mdir,atan2(mx,mz),min(1,dt*11));
 const still=P.gr&&m<.05&&P.v<.5&&!P.swim;if(still&&!P.act)P.act={n:'nthrow',f:L.f,hl:.05,leg:1,x:0,y:0,z:0};else if(!still&&P.act?.n==='nthrow')P.act=null;if(P.act)P.act.f=L.f;const x=AIM.p.x-P.x,z=AIM.p.z-P.z;P.a=turn(P.a,hypot(x,z)>1.3?atan2(x,z):ST.yaw+PI,min(1,dt*(L.want?34:15)));
 if(!P.gr&&!P.gl)P.vy=max(P.vy,-5);if(!TRI.drive)TRI.drive={keys:MOVES.nthrow,f:0,in:.07};TRI.drive.f=L.f;return true};
/* the last part of the throw: three frames, then it leaves her hand */
export const throwing=dt=>{if(!L.go)return;L.f+=dt*75;if(TRI.drive)TRI.drive.f=L.f;if(P.act?.n==='nthrow')P.act.f=L.f;if(L.f>=15){L.go=false;aim(true,ST.time);resolve(D);launch()}};
const q=new T.Quaternion(),Y=V(0,1,0);
/* while she walks or falls only her back turns with the throw. Called before the trident is posed */
export const pose=dt=>{const w=(L.on==='aim'&&!L.hung&&P.act?.n!=='nthrow'||L.on==='fly'&&!FLY.gone)?1:0;L.turn+=(w-L.turn)*(1-Math.exp(-dt*18));if(L.turn<.01)return;const y=L.f<=12?44*ss(0,10,L.f):mix(44,-30,ss(12,16,L.f));turnChest(L.f<=12?-6:10,y,4,L.turn);for(const[n,k]of[['Neck',.45],['Head',.5]])twist(n,q.setFromAxisAngle(Y,-y*PI/180*k*L.turn))};
export const view=(c,dt=.016)=>{const s=L.cam+=((aiming()&&!ST.FPV?1:0)-L.cam)*(1-Math.exp(-dt*9));if(s>.01&&!ST.cine&&!ST.FPV){const sx=cos(ST.yaw),sz=-sin(ST.yaw);let d=.55*s;const o=c.position,k=cast(o.x,o.y,o.z,sx,0,sz,d+.25);if(k<Infinity)d=max(0,k-.25);o.x+=sx*d;o.z+=sz*d;o.y+=.12*s;c.updateMatrixWorld()}
 if((L.on==='hang'||L.on==='aim'&&L.hung)&&!ST.cine&&!ST.FPV){/* never into the wall she hangs from */const o=c.position,d=(o.x-P.x)*D.n.x+(o.z-P.z)*D.n.z+.3;if(d<0){/* beside her and a little above, so that she does not fill the picture */const k=ss(0,1.1,-d),r=1.25*k,t=(D.n.z*cos(ST.yaw)+D.n.x*sin(ST.yaw))>=0?1:-1;o.x-=D.n.x*d;o.z-=D.n.z*d;let q=cast(o.x,o.y,o.z,D.n.z*t,0,-D.n.x*t,r+.25);q=min(r,max(0,q-.25));o.x+=D.n.z*t*q;o.z-=D.n.x*t*q;o.y=mix(o.y,max(o.y,P.y+2.05),k);c.updateMatrixWorld()}}
 if(L.jolt>.002&&!calm&&!ST.cine){c.position.y-=L.jolt*.8;c.updateMatrixWorld()}L.jolt=(L.jolt||0)*Math.exp(-dt*12)};
export const zoom=()=>mix(1,.78,L.cam)*(L.on==='hang'?1.15:1);
/* a ring of water shows where she would come out */
export const after=dt=>{L.cool=max(0,L.cool-dt)};
export const draw=()=>{if(L.on!=='aim'||L.t<.14||L.go)return;aim(false,ST.time);resolve(D2);const o=D2,t=ST.time,k=ss(.14,.3,L.t),r=.95+.07*sin(t*6),s=1+AIM.p.distanceTo(cam.position)*.045;
 if(o.kind==='land'){W.circle(o.p,r*s,.2*s,k,{c:W.SEA});W.circle(o.p,r*.4*s,.11*s,k,{sp:-2});for(let i=0;i<3;i++){const u=(t*.9+i/3)%1,g=t*2+i*2.1;a.set(o.p.x+cos(g)*r*s*.8,o.p.y+u*1.5,o.p.z+sin(g)*r*s*.8);W.blob(a,.055*s*(1-u*.6),k*(1-u),W.LIGHT)}}
 else{/* in the air, or on a wall: a drop that hangs there */const p=o.kind==='hang'?o.hit:o.p;W.blob(p,.16*s*(1+.1*sin(t*7)),k*.9,W.LIGHT);for(let i=0;i<4;i++){const g=t*3+i*PI/2;c.setFromMatrixColumn(cam.matrixWorld,0).multiplyScalar(cos(g)*.42*s);a.copy(p).add(c);c.setFromMatrixColumn(cam.matrixWorld,1).multiplyScalar(sin(g)*.42*s);a.add(c);W.blob(a,.05*s,k*.9,W.SEA)}}};
