/* How Vayren fights. His sword cuts the air itself, and the cut arrives where he aims before anyone sees the blade move:
   Wind Cutter (held: one great cut out of the scabbard), Thousand Cuts, Sky Splitter, Silent Draw, and the great one, the Storm Shrine.
   Every attack goes to the spot under the small mark in the middle of the picture (fight/aim.js); he turns there first.
   F.on names what he is doing, F.t how long. While F.held this file alone moves him. Metres in the world */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V,calm,now} from '../world/palette.js';
import {cam} from '../world/ink.js';
import {A} from '../world/region.js';
import {H,WATER} from '../world/land.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ,HEADI} from '../world/animation.js';
import {cast,push,crosses,lookRound,castFar} from '../world/collide.js';
import {floorY,setView,size} from '../world/walk.js';
import {FOES,hitFoe} from '../world/yard.js';
import * as I from '../fight/ink.js';
import {AIM,aim,place} from '../fight/aim.js';
import * as X from './rider-fx.js';
import {look,makeLooks} from './rider-face.js';
import {SW,poseSword,placeSword,setSword} from './rider-sword.js';
const {rnd,up}=X;

export const DEEDS=[{id:'cutter',name:'Cut',long:'Wind Cutter',cool:0},{id:'cuts',name:'Shred',long:'Thousand Cuts',cool:8},{id:'splitter',name:'Split',long:'Sky Splitter',cool:10},{id:'draw',name:'Draw',long:'Silent Draw',cool:12},{id:'shrine',name:'Shrine',long:'Storm Shrine',cool:0}];
export const cd=[0,0,0,0,0];
export const F={on:null,t:0,held:false,power:1,down:false,k:0,air:0,g:0,pull:0};
const able=()=>ST.mode==='play'&&!P.sea&&!P.ride&&!P.sit&&!P.edge&&!P.climb&&!(P.swim&&P.gr)&&!P.hide||F.on;
export const state=()=>({cool:cd.slice(1,4),power:F.power,on:F.on,able:able()});
const charge=n=>{if(F.on!=='shrine')F.power=min(1,F.power+n)};
const turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k,CHIP=[I.STRAW,I.WOOD],a=V(0,0,0),b=V(0,0,0),c=V(0,0,0),v=V(0,0,0);
const act=(n,o)=>{P.turn=P.roll=null;P.act={n,f:0,hl:.06,leg:P.gr?1:0,x:0,y:0,z:0,...o};return P.act};
let shake=0,last={mx:0,mz:0,m:0},want=false,done=0,dir=0;
const jolt=(k,p)=>{shake=max(shake,k*(p?1-ss(18,70,hypot(P.x-p.x,P.z-p.z)):1))};
const foes=()=>A.id==='town'?FOES:[];
const struck=(e,dmg,dx,dz,f,o={})=>{if(!hitFoe(e,dmg,dx,dz,f))return false;charge(.035*dmg);if(o.quiet)return true;const s=e.big?1.25:.4,tx=cam.position.x-e.x,tz=cam.position.z-e.z,l=hypot(tx,tz)||1;I.strikeAt(e.x+tx/l*s,o.y??e.y+e.mid+rnd(-.3,.3),e.z+tz/l*s,dx,dz,f,CHIP[e.chips]);return true};
const still=t=>{if(!calm)ST.still=max(ST.still||0,t)};
/* one hair-thin cut through the middle of a body, slanted by q as the eye sees it */
const through=(e,q,l,o)=>{a.setFromMatrixColumn(cam.matrixWorld,0).multiplyScalar(cos(q)).addScaledVector(b.setFromMatrixColumn(cam.matrixWorld,1),sin(q)).normalize();c.set(e.x,e.y+(o?.h??e.mid),e.z);v.copy(cam.position).sub(c).normalize();c.addScaledVector(v,e.r+.1);X.cutLine(a.clone().multiplyScalar(-l).add(c),a.clone().multiplyScalar(l).add(c),o)};
/* he looks where the dot is */
const face=(dt,k=18)=>{const x=AIM.p.x-P.x,z=AIM.p.z-P.z;dir=hypot(x,z)>1.2?atan2(x,z):ST.yaw+PI;P.a=turn(P.a,dir,1-Math.exp(-dt*k));ST.mdir=dir};
const chestAt=(o,h=1.32)=>o.set(P.x+sin(P.a)*.7,P.y+h,P.z+cos(P.a)*.7);

/* =============== WIND CUTTER =============== at: the frames in which a slash leaves the blade, tilt: how it is slanted, next: from here the next can follow */
export const CUT=[
 {n:'rcut1',f0:.6,at:[3.6],tilt:[.16],next:9,end:22,s:1.9,dmg:1,f:.9},
 {n:'rcut2',f0:1,at:[4.8],tilt:[.72],next:10,end:23,s:1.9,dmg:1,f:.9},
 {n:'rcut3',f0:1,at:[4.2,11],tilt:[.86,-.80],next:18,end:33,s:2.3,dmg:1,f:1.3}],RATE=39;
/* the slash itself: from his blade to the dot. It cuts everybody on its way */
const send=(tilt,s,dmg,f,o={})=>{chestAt(a,o.h);const d=b.copy(AIM.p).sub(a);let L=d.length();d.divideScalar(L);if(AIM.on===null)L=60;/* across: level, seen along its way, and then tilted */const r=c.set(-d.z,0,d.x).normalize(),u=v.crossVectors(r,d).normalize(),w=r.clone().multiplyScalar(cos(tilt)).addScaledVector(u,sin(tilt)).normalize();
 /* the houses may be nearer to him than to the eye */const k=min(L,cast(a.x,a.y,a.z,d.x,d.y,d.z,min(L,60)));const kind=k<L-.6?'wall':AIM.on?.kind,foe=k<L-.6?null:AIM.on?.foe;
 X.slash({p:a.clone(),d:d.clone(),w,s,len:k,sp:o.sp??105,big:o.big,step(q,was){for(const e of foes()){if(e.down||q.met.has(e))continue;const x=e.x-q.from.x,z=e.z-q.from.z,h=hypot(q.d.x,q.d.z)||1,t=(x*q.d.x+z*q.d.z)/(h*h);if(t<was-.8||t>q.at+.4)continue;const X_=q.from.x+q.d.x*t-e.x,Z_=q.from.z+q.d.z*t-e.z,Y_=q.from.y+q.d.y*t;if(hypot(X_,Z_)>e.r+q.s*abs(cos(tilt))*.9||Y_<e.y-.8||Y_>e.y+e.h+.8)continue;q.met.add(e);bite(e,q,tilt,dmg,f)}},
  end(q){const p=q.p,far=AIM.on===null&&!kind;if(far)return;if(foe&&!q.met.has(foe)&&!foe.down){q.met.add(foe);bite(foe,q,tilt,dmg,f)}
   if(kind==='water'){for(let i=0;i<10;i++)I.bit(p.x,p.y+.1,p.z,rnd(-2,2),rnd(2,6),rnd(-2,2),{k:6,s:rnd(.05,.12),l:1,d:.7,g:12,r:.5,c:I.PALE});return}
   if(kind!=='foe'){/* a clean cut stays in whatever it met */const m=q.s*(o.big?1.25:.8);if(kind==='ground')X.gashAt(p.x,p.z,p.y,atan2(q.w.x,q.w.z)+(abs(cos(tilt))<.35?P.a:0),m*2.2,{w:o.big?.13:.07,d:4});else{a.copy(p).addScaledVector(q.d,-.12);X.cutLine(a.clone().addScaledVector(q.w,-m),a.clone().addScaledVector(q.w,m),{d:2.4,w:.05,c:I.INK})}}
   a.copy(p).addScaledVector(q.d,-.15);X.cutLine(a.clone().addScaledVector(q.w,-q.s*1.3),a.clone().addScaledVector(q.w,q.s*1.3),{d:.26,w:o.big?.12:.06});for(let i=0;i<(calm?3:o.big?22:7);i++){const j=rnd(-1,1)*q.s;I.bit(p.x+q.w.x*j-q.d.x*.2,p.y+q.w.y*j,p.z+q.w.z*j-q.d.z*.2,-q.d.x*rnd(1,5)+rnd(-2,2),rnd(1,5),-q.d.z*rnd(1,5)+rnd(-2,2),{k:i%3?6:3,s:i%3?rnd(.03,.09):.02,l:i%3?1:7,d:rnd(.35,.8),g:12,r:1,c:X.EARTH[i%4]})}if(o.big)jolt(.14,p)}})};
const bite=(e,q,tilt,dmg,f)=>{const l=hypot(q.d.x,q.d.z)||1;struck(e,dmg,q.d.x/l,q.d.z/l,f);through(e,tilt,q.s*(e.big?1.7:1.05),{d:.30,w:.03+.03*f});still(.03+.02*f);jolt(.04*f,e);ST.onHit?.(f)};
const cut=k=>{const C=CUT[k];F.on='cut';F.k=k;F.t=0;want=false;done=0;aim(false,ST.time);act(C.n,{f:SW.at===1&&k===0?1.6:C.f0,hl:.045});/* from the scabbard he draws first */F.lag=SW.at?0:.13;SW.at=1;if(!P.gr&&F.air<5){F.air++;P.vy=max(P.vy,1.6)}const t=I.TRAIL[0];t.life=.20};
const cutting=(dt,m)=>{const C=CUT[F.k],go=max(0,dt-F.lag);F.lag=max(0,F.lag-dt);const f=P.act.f=min(C.end-.02,P.act.f+go*RATE);F.t+=dt;P.act.leg=P.gr?1:0;aim(false,ST.time);face(dt,30);P.v*=Math.exp(-dt*(P.gr?7:1.5));if(!P.gr)P.vy=max(P.vy,-3.4);
 I.TRAIL[0].on=C.at.some(q=>f>q-2.6&&f<q+3.4)?1:0;while(done<C.at.length&&f>=C.at[done]){send(C.tilt[done]+rnd(-.12,.12),C.s,C.dmg,C.f);if(C.at.length>1)jolt(.03);done++}
 if(f>=C.next){if(want){cut((F.k+1)%3);return}if(F.down){gather();return}if(m>.3&&f>C.next+3||f>=C.end-.1)stop()}};

/* =============== THE GREAT CUT =============== back into the scabbard. The wind runs together at the hilt for as long as he waits, and then */
const FULL=.85;
const gather=()=>{F.on='gather';F.t=0;F.g=0;F.full=false;aim(false,ST.time);act('rgather',{f:SW.at?0:12,hl:.09,from:SW.at})};
export const gatherOn=()=>{if(F.on==='cut'||F.on==='gather'){F.down=true;return true}if(F.on||!able()||ST.open||P.gl)return false;F.down=true;P.charge=0;gather();return true};
const gathering=dt=>{F.t+=dt;const f=P.act.f=min(29.9,P.act.f+dt*(P.act.f<14?38:16));P.act.leg=P.gr?1:0;aim(false,ST.time);face(dt,14);P.v*=Math.exp(-dt*(P.gr?8:1.2));if(!P.gr)P.vy=max(P.vy,-2.2);
 if(f>12){F.g=min(1,F.g+dt/FULL);if(F.g>=1&&!F.full){F.full=true;ST.onHit?.(.6);I.bit(SW.mid.x,SW.mid.y,SW.mid.z,0,0,0,{k:5,s:.5,l:1,d:.16,g:0,r:0,w:0,grow:1,c:I.PALE})}
  if(!F.down){big();return}}
 /* threads of air run in from all round */if(!calm&&f>8)for(let i=0;i<1+(Math.random()<dt*60?1:0);i++){if(Math.random()>dt*(50+50*F.g))continue;const q=rnd(0,6.28),r=rnd(1.6,3.2),h=rnd(-.6,1.6),k=5.2;I.bit(SW.mid.x+cos(q)*r,SW.mid.y+h,SW.mid.z+sin(q)*r,-cos(q)*r*k+sin(q)*3,-h*k,-sin(q)*r*k-cos(q)*3,{k:3,s:.016,l:rnd(9,20),d:.21,g:0,r:.4,c:i%2?I.PALE:X.WIND,dart:1})}};
const big=()=>{const g=F.g;F.on='big';F.t=0;done=0;aim(true,ST.time);act('rdraw',{f:.5,hl:.03});const t=I.TRAIL[0];t.life=.34;F.g=g};
const bigCut=(dt,m)=>{F.t+=dt;const f=P.act.f=min(48.9,P.act.f+dt*(P.act.f<7?44:P.act.f<12?30:26));P.act.leg=P.gr?1:0;face(dt,30);P.v*=Math.exp(-dt*(P.gr?8:1.2));if(!P.gr)P.vy=max(P.vy,-2.2);I.TRAIL[0].on=f>2.4&&f<9?1:0;
 if(!done&&f>=4){done=1;const g=F.g;send(.10,mix(2.8,6.4,g),mix(2.5,6,g),mix(1.4,2.4,g),{big:true,sp:120,h:1.15});still(.05);jolt(.08+.12*g);ST.onHit?.(1+g);/* grass and dust blown aside */for(let i=0;i<(calm?4:24*g+8);i++){const s=i%2?1:-1,q=P.a+s*rnd(.7,1.7),w=rnd(3,9);I.bit(P.x+sin(q)*.8,P.y+.15,P.z+cos(q)*.8,sin(q)*w,rnd(.5,2.5),cos(q)*w,{k:6,s:rnd(.05,.13),l:1,d:rnd(.3,.6),g:5,r:3,c:i%3?I.PALE:X.EARTH[1]})}}
 if(f>12&&want){cut(1);return}if(f>17&&m>.3||f>=48.8)stop()};

/* =============== THOUSAND CUTS =============== he points at it. White hairlines hang in the air, crossing each other. Then all of them land */
const MILL={t:99,p:V(0,0,0),list:[]},HANG=1.08,RC=3.3;
const cuts=()=>{place(MILL.p,80,ST.time);F.on='cuts';F.t=0;done=0;MILL.t=99;act('rpoint',{hl:.08});SW.at=1;return true};
const mill=()=>{const p=MILL.p;MILL.t=0;MILL.tick=0;MILL.list=foes().filter(e=>!e.down&&hypot(e.x-p.x,e.z-p.z)<RC+e.r&&abs(e.y-p.y)<5);v.copy(cam.position).sub(p);const l=MILL.list,big=l.find(e=>e.big),N=calm?16:46;
 for(let i=0;i<N;i++){const e=l.length?l[i%l.length]:null,h=e?e.y+(e.big?rnd(.8,4.8):rnd(.3,1.8)):p.y+rnd(.25,2.4),s=e?e.big?1.5:.5:1.7;a.set((e?e.x:p.x)+rnd(-s,s),h,(e?e.z:p.z)+rnd(-s,s));/* on the side one sees */if(e){v.copy(cam.position).sub(a).setY(0).normalize();a.addScaledVector(v,e.r+.3)}const q=atan2(v.x,v.z)+PI/2+rnd(-.7,.7)+(i%2?PI:0),t=rnd(-1.25,1.25),L=rnd(1.5,e?.big||big?4.6:3);b.set(sin(q)*cos(t),sin(t),cos(q)*cos(t)).multiplyScalar(L);const w=.62*(i/N)**.8;
  X.cutLine(a.clone().sub(b),a.clone().add(b),{wait:w,pre:HANG-w+(i/N)*.34,d:.20,w:rnd(.05,.10),land:o=>landed(o,e,i)})}
 for(let i=0;i<(calm?3:9);i++)X.gashAt(p.x+rnd(-1.8,1.8),p.z+rnd(-1.8,1.8),p.y,rnd(0,PI),rnd(1.6,4.2),{wait:HANG+rnd(0,.34),w:rnd(.05,.12),d:5.5})};
const landed=(o,e,i)=>{v.copy(o.q).sub(o.p).normalize();if(e&&!e.down)struck(e,e.big?.4:.42,rnd(-1,1),rnd(-1,1),.38,{y:(o.p.y+o.q.y)/2,quiet:i%3>0});else if(i%2===0)I.bit((o.p.x+o.q.x)/2,max(MILL.p.y+.1,(o.p.y+o.q.y)/2),(o.p.z+o.q.z)/2,v.x*4,rnd(1,4),v.z*4,{k:6,s:rnd(.05,.12),l:1,d:.6,g:11,r:1,c:X.EARTH[i%4]});jolt(.09,MILL.p);if(i%7===0)ST.onHit?.(.8);if(i===0)still(.06)};
const shred=(dt,m)=>{F.t+=dt;const f=P.act.f=min(47,P.act.f+dt*(P.act.f<30?26:32));P.act.leg=P.gr?1:0;AIM.p.copy(MILL.p);face(dt,24);P.v*=Math.exp(-dt*8);if(!P.gr)P.vy=max(P.vy,-1.4);if(!done&&f>=7.5){done=1;mill();ST.onHit?.(.5)}/* the light goes down round the target, so that only the white lines are left */if(MILL.t<9){const D=I.DARK,k=.62*ss(.1,.8,MILL.t)*(1-ss(HANG+.30,HANG+.62,MILL.t));D.k=k;D.f=1.4;D.cut=D.line=0;D.s=.75;v.copy(MILL.p);v.y+=1.4;v.project(cam);D.p.set(v.x*.5+.5,v.y*.5+.5)}/* he holds the blade still until they land */if(done&&MILL.t<HANG-.1)P.act.f=min(P.act.f,29.5);I.TRAIL[0].on=f>30&&f<36?1:0;if(f>38&&(m>.3||want)||f>=46.9)stop()};

/* =============== SKY SPLITTER =============== */
const split=()=>{place(MILL2,90,ST.time);AIM.p.copy(MILL2);F.t=0;done=0;SW.at=1;const g=max(H(P.x,P.z),WATER(P.x,P.z)),h=P.gr?0:P.y-floorY(P.x,P.z,P.y,.4);F.from=P.y;const t=I.TRAIL[0];t.life=.32;
 if(!P.gr&&h>1.6){F.on='fall';P.gl=false;P.leap=null;P.vy=max(-4,min(P.vy,3));act('rfall',{leg:0,hl:.1})}else{F.on='split';act('rsplit',{hl:.05})}return true},MILL2=V(0,0,0);
const falling=dt=>{const t=F.t+=dt;P.act.f=(P.act.f+dt*24)%20;P.act.leg=0;P.leap=null;P.gl=false;AIM.p.copy(MILL2);face(dt,14);P.v+=(1.9-P.v)*min(1,dt*3);if(!P.gr)P.vy=t<.16?mix(P.vy,2,min(1,dt*10)):max(-58,P.vy-dt*150);
 if(!calm&&t>.2)for(let i=0;i<2;i++)I.bit(P.x+rnd(-1.2,1.2),P.y+rnd(-2,2),P.z+rnd(-1.2,1.2),0,18,0,{k:3,s:.016,l:26,d:.2,g:0,r:0,c:I.PALE,dart:1});
 if(P.swim&&P.gr){stop();return}if(P.gr){F.k=min(1,max(0,F.from-P.y)/42);F.on='split';F.high=true;P.v=0;P.imp=0;act('rsplit',{f:10,hl:.02});P.leap=null}else if(t>6)stop()};
/* the way along the ground: from his feet to the spot and on, over steps and slopes, but not through houses */
const way=(L,q)=>{const O=[],dx=sin(q),dz=cos(q);let y=P.y,n=max(6,Math.ceil(L/1.3));const wall=castFar(P.x,P.y+1.5,P.z,dx,0,dz,L);for(let i=0;i<=n;i++){const d=1.4+i*L/n,x=P.x+dx*d,z=P.z+dz*d;if(d>wall+.4)break;const g=max(floorY(x,z,y+.9,.4),WATER(x,z));if(g>y+2.4||g<y-7)break;y=g;O.push(V(x,g+.05,z))}return O};
const splitting=(dt,m)=>{F.t+=dt;const f=P.act.f=min(42.9,P.act.f+dt*(P.act.f<14?38:30));P.act.leg=P.gr?1:0;if(f<11)face(dt,24);P.v*=Math.exp(-dt*9);if(!P.gr)P.vy=max(P.vy,-2);I.TRAIL[0].on=f>9&&f<15?1:0;
 if(!done&&f>=12.2){done=1;const k=F.high?F.k:0,far=hypot(MILL2.x-P.x,MILL2.z-P.z),L=max(far+3,mix(20,46,k)),path=way(L,dir);F.high=false;still(.05+.07*k);jolt(.14+.3*k);ST.onHit?.(1.5+1.5*k);
  if(path.length>2){const D=hypot(path.at(-1).x-path[0].x,path.at(-1).z-path[0].z),met=new Set,h=mix(6.5,17,k);X.wave({path,L:D,d:V(sin(dir),0,cos(dir)),h,w:mix(.30,.85,k),sp:mix(46,62,k),split:true,step(s0,s1){for(const e of foes()){if(e.down||met.has(e))continue;const x=e.x-path[0].x,z=e.z-path[0].z,t=x*sin(dir)+z*cos(dir),s=x*cos(dir)-z*sin(dir);if(t<s0-1||t>s1+.5||abs(s)>e.r+mix(1.3,2.6,k)||abs(e.y-P.y)>9)continue;met.add(e);const g=s>=0?1:-1;struck(e,mix(4,8,k),cos(dir)*g*.9+sin(dir)*.4,-sin(dir)*g*.9+cos(dir)*.4,mix(1.7,2.6,k));through(e,PI/2-.08,e.big?3.4:1.8,{d:.4,w:.10});jolt(.12,e);still(.04);ST.onHit?.(1.6)}}})}
  for(let i=0;i<(calm?6:20+40*k);i++){const q=rnd(0,6.28),w=rnd(3,7+10*k);I.bit(P.x+sin(dir)*1.2,P.y+.2,P.z+cos(dir)*1.2,sin(q)*w,rnd(1,5+5*k),cos(q)*w,{k:6,s:rnd(.06,.16+.1*k),l:1,d:rnd(.4,.9),g:11,r:1.5,c:X.EARTH[i%4]})}}
 if(f>20&&(m>.3||want)||f>=42.8)stop()};

/* =============== SILENT DRAW =============== he is gone, and stands behind them. When the sword clicks home, they are cut */
const RUN={list:[],fx:0,fy:0,fz:0,tx:0,ty:0,tz:0};
/* a safe step: only as far as nothing is in the way */
const slide=(dx,dz)=>{const n=max(1,Math.ceil(hypot(dx,dz)/.2));for(let i=0;i<n;i++){const x=P.x,z=P.z,y=P.y;P.x+=dx/n;P.z+=dz/n;const g=floorY(P.x,P.z,P.y,.6);if(push(P)>.1||crosses(x,P.y,z,P.x,P.y,P.z)||g-P.y>.8||P.y-g>3||WATER(P.x,P.z)>g+.7){P.x=x;P.z=z;P.y=y;return false}P.y=g}return true};
const draw=()=>{place(MILL2,60,ST.time);AIM.p.copy(MILL2);if(!P.gr||P.swim){return false}const x=MILL2.x-P.x,z=MILL2.z-P.z,l=hypot(x,z);dir=l>1.2?atan2(x,z):ST.yaw+PI;const dx=sin(dir),dz=cos(dir);let L=max(6,min(26,l+3));
 const on=foes().filter(e=>{if(e.down)return false;const X_=e.x-P.x,Z_=e.z-P.z,t=X_*dx+Z_*dz,s=abs(X_*dz-Z_*dx);return t>-.2&&t<26&&s<1.7+e.r&&abs(e.y-P.y)<3}).sort((p,q)=>hypot(p.x-P.x,p.z-P.z)-hypot(q.x-P.x,q.z-P.z)).slice(0,5);if(on.length){const e=on.at(-1);L=max(L,min(28,(e.x-P.x)*dx+(e.z-P.z)*dz+e.r+2.2))}
 const o={x:P.x,y:P.y,z:P.z};let s=0;while(s<L&&slide(dx*.3,dz*.3))s+=.3;Object.assign(RUN,{fx:o.x,fy:o.y,fz:o.z,tx:P.x,ty:P.y,tz:P.z,list:on.filter(e=>(e.x-o.x)*dx+(e.z-o.z)*dz<s+.6),len:s});P.x=o.x;P.y=o.y;P.z=o.z;
 F.on='draw';F.t=0;F.st='bow';F.held=true;done=0;P.v=0;act('rgather',{f:14,hl:.05,from:SW.at});return true};
const drawing=dt=>{const t=F.t+=dt;P.v=P.vy=0;P.swim=false;P.gr=true;P.a=turn(P.a,dir,1-Math.exp(-dt*40));ST.mdir=dir;const o=RUN;
 if(F.st==='bow'){/* one breath */if(t<.16)return;F.st='gone';F.t0=t;P.hide=true;setSword(1);const x=(o.tx-o.fx),z=(o.tz-o.fz),n=calm?10:42;for(let i=0;i<n;i++){const u=rnd(0,1),k=rnd(2,5);I.bit(o.fx+x*u*.25+rnd(-.4,.4),o.fy+rnd(.1,1.9),o.fz+z*u*.25+rnd(-.4,.4),x*k*.4+rnd(-2,2),rnd(-.5,2),z*k*.4+rnd(-2,2),{k:3,s:rnd(.012,.03),l:rnd(8,22),d:rnd(.2,.45),g:0,r:3,c:i%3?I.PALE:X.WIND,dart:1})}
  /* the way he took: three threads of wind */for(let i=0;i<3;i++){const h=.45+i*.5,q=rnd(-.25,.25);X.cutLine(a.set(o.fx+q,o.fy+h,o.fz+q),b.set(o.tx-q,o.ty+h,o.tz-q),{d:.55,w:.05-.01*i,wait:.02*i})}ST.onHit?.(.8);return}
 if(F.st==='gone'){const k=ss(0,.17,t-F.t0);P.x=mix(o.fx,o.tx,k);P.y=mix(o.fy,o.ty,k);P.z=mix(o.fz,o.tz,k);P.hide=true;if(t-F.t0<.19)return;P.x=o.tx;P.y=o.ty;P.z=o.tz;P.hide=false;F.st='slide';act('rslide',{f:0,hl:.001});setSword(1);behold();
  for(let i=0;i<(calm?5:18);i++){const q=dir+rnd(-1,1),w=rnd(3,8);I.bit(P.x,P.y+rnd(.1,.4),P.z,sin(q)*w,rnd(.3,1.6),cos(q)*w,{k:6,s:rnd(.05,.13),l:1,d:rnd(.3,.7),g:4,r:4,c:i%2?I.PALE:X.EARTH[1]})}return}
 const f=P.act.f=min(83,P.act.f+dt*(P.act.f<10?26:P.act.f<32?42:P.act.f<58?27:30));
 if(!done&&f>=62){done=1;/* the click */I.bit(SW.mid.x,SW.mid.y,SW.mid.z,0,0,0,{k:5,s:.34,l:1,d:.2,g:0,r:0,w:0,grow:1,c:I.PALE});F.click=.09;ST.onHit?.(.6)}
 if(F.click>0&&(F.click-=dt)<=0){F.click=0;const l=o.list;for(const e of l){for(let i=0;i<4;i++)through(e,i*PI/4+rnd(-.25,.25),(e.big?3.2:1.7)*rnd(.8,1.15),{d:.42,w:.09,wait:i*.012,h:e.big?rnd(1.6,4):rnd(.8,1.4)});struck(e,5,rnd(-1,1),rnd(-1,1),2.1)}
  if(!l.length)for(let i=0;i<7;i++){const u=(i+.8)/8,x=mix(o.fx,o.tx,u),z=mix(o.fz,o.tz,u),y=mix(o.fy,o.ty,u);through({x,y,z,r:0,mid:1.2},rnd(-1.4,1.4),1.5,{d:.4,w:.07,wait:i*.02})}
  for(let i=0;i<6;i++){const u=(i+.8)/6.5;X.gashAt(mix(o.fx,o.tx,u),mix(o.fz,o.tz,u),mix(o.fy,o.ty,u),dir+rnd(.6,2.4),rnd(1.6,3.4),{w:.08,d:4.5,wait:i*.02})}jolt(l.length?.24:.1);still(l.length?.12:.04);ST.onHit?.(l.length?2.2:.8);F.held=false}
 if(done&&f>70&&(last.m>.3||want||f>=82.5))stop()};

/* one sees him from the front, and them behind his back */
const DC={k:0,s:1,p:V(0,0,0),l:V(0,0,0)};
const behold=()=>{lookRound(P.x,P.y,P.z,30);const sn=sin(dir),cs=cos(dir);let most=.55;DC.on=false;c.set(P.x,P.y+1.4,P.z);for(const[f,r,h]of[[3.0,1.5,2.15],[3.0,-1.5,2.15],[3.3,.4,2.3],[2.4,2.3,2.2],[2.4,-2.3,2.2],[2.2,1,2.1]]){v.set(P.x+sn*f-cs*r,P.y+h,P.z+cs*f+sn*r);const k=clear(v,c.clone(),.2);if(k>most+.03){most=k;DC.on=true;DC.p.copy(v);DC.r=r;DC.fr=f}}if(!DC.on||ST.FPV||calm)return;DC.t=0;DC.out=0;DC.way=null;DC.fov=cam.fov;ST.cine=beholding};
const beholding=(cam,dt)=>{DC.t+=dt;const sn=sin(dir),cs=cos(dir),k=ss(0,2.2,DC.t);if(F.on!=='draw'||done&&F.click===0&&P.act?.f>72)DC.out+=dt;let e=ss(0,.45,DC.out);if(e>0){DC.way??=clear(cam.position,DC.p.clone(),.4)>.97;if(!DC.way&&e<1)e=0}a.copy(cam.position);const bq=q.copy(cam.quaternion).clone();if(e>=1){ST.cine=null;cam.fov=DC.fov;cam.updateProjectionMatrix();return}
 cam.position.copy(DC.p);cam.position.x-=sn*.5*k;cam.position.z-=cs*.5*k;cam.position.y=max(cam.position.y,H(cam.position.x,cam.position.z)+.3);v.set(P.x-sn*2.2-cs*DC.r*-.25,P.y+1.2,P.z-cs*2.2+sn*DC.r*-.25);cam.lookAt(v);let z=mix(56,50,k);if(e>0){cam.position.lerp(a,e);cam.quaternion.slerp(bq,e);z=mix(z,DC.fov,e)}cam.fov=z;cam.updateProjectionMatrix();if(shake>.002){cam.position.x+=(Math.random()-.5)*shake*.4;cam.position.y+=(Math.random()-.5)*shake*.4}cam.updateMatrixWorld()};

/* =============== STORM SHRINE ===============
   seconds: 0 the wind dies and the colours go, 1.0 the sword before his face, 2.3 it stands in the ground and the shrine rises behind him, 4.3 everything within the circle is cut,
   8.4 silence, 9.75 one last draw: a white line across the whole picture, 10.1 the sky opens along it, 12.6 the sword is home */
const T_={face:.95,stab:2.3,rise:2.45,full:4.25,over:8.25,quiet:8.5,line:9.75,open:10.12,home:12.25,end:13.2},RS=14,BACK=17;
const N={p:V(0,0,0),x:0,y:0,z:0,a:0,s:1,d:20,at:V(0,0,0),pick:[]};
const spot=(o,f,r,h)=>{const s=sin(N.a),k=cos(N.a);return o.set(N.x+s*f-k*r,N.y+h,N.z+k*f+s*r)};
/* how much of the way from q to p is free, 0 to 1. Straw men count too, unless told otherwise */
const clear=(p,q,r=.5,bare)=>{a.copy(p).sub(q);const D=a.length();a.divideScalar(D);let k=min(D,castFar(q.x,q.y,q.z,a.x,a.y,a.z,D));if(!bare)for(const e of foes()){const t=((e.x-q.x)*a.x+(e.z-q.z)*a.z)/max(.01,a.x*a.x+a.z*a.z);if(t<.3||t>D+1)continue;if(hypot(q.x+a.x*t-e.x,q.z+a.z*t-e.z)<e.r+(e.big?1:.45)+r&&q.y+a.y*t<e.y+e.h+.3)k=min(k,t)}return k/D};
/* seen from him, but f counts away from the shrine: him in front and the shrine beyond */
const spotS=(o,f,r,h)=>{const s=sin(N.sa),k=cos(N.sa);return o.set(N.x+s*f-k*r,N.y+h,N.z+k*f+s*r)};
const shrine=()=>{if(!P.gr||P.swim){ST.onSay?.('The Storm Shrine needs firm ground under his feet');return false}place(N.p,46,ST.time);const x=N.p.x-P.x,z=N.p.z-P.z,l=hypot(x,z);dir=l>1?atan2(x,z):ST.yaw+PI;
 F.on='shrine';fov=cam.fov;F.t=0;F.held=true;F.power=0;done=0;P.v=0;P.charge=0;Object.assign(N,{x:P.x,y:P.y,z:P.z,a:dir,d:l,fpv:ST.FPV,n:0,said:false,stab:false,line:false,open:false,boom:0,frame:0,pick:[],s:1,way:null});if(ST.FPV)setView(false);P.a=dir;
 /* so close that he himself would stand in the middle: the circle moves on a little */if(l<9)N.p.set(P.x+sin(dir)*9,0,P.z+cos(dir)*9),N.p.y=X.land(N.p.x,N.p.z,P.y),N.d=9;lookRound(P.x,P.y+4,P.z,85);X.setRing(N.p,RS);setSword(0);
 /* the shrine stands behind him, more or less: where it and the places of the camera before him are free */let best=-9;for(const g of[0,.3,-.3,.6,-.6,.9,-.9,1.25,-1.25])for(const k of[BACK,BACK+7,BACK+15]){let q=-.35*abs(g)-.014*(k-BACK);N.sa=N.a+g;for(const[f,x]of[[14.5,2.5],[7,-2.5]]){spotS(b,f,x,1.4);q+=.5*clear(b,spot(c,0,0,1.6).clone(),.3);for(const[r,h]of[[0,9],[0,20],[-9,13],[9,13]])q+=.25*clear(spotS(v,-k+4,r,h),b.clone(),0,true)}if(q>best){best=q;N.b=N.sa;spotS(N.at,-k,0,0)}}N.sa=N.b;N.at.y=min(N.y,max(H(N.at.x,N.at.z),N.y-5));X.placeShrine(N.at,atan2(N.x-N.at.x,N.z-N.at.z),1.12);
 Object.assign(X.SH,{k:0,cut:0,fade:0,flash:0});Object.assign(X.SKY,{k:0,open:0,dir:N.sa,x:P.x,y:P.y+95,z:P.z});act('rshrine',{f:0,hl:.14});P.gl=false;ST.onFilm?.(true);ST.onNight?.(true);ST.onDrain?.(true);ST.cine=film;return true};
const CLIP=[[0,0],[.3,10],[.85,26],[1.05,32],[1.25,38],[1.95,54],[2.14,60],[2.3,64],[2.6,72],[8.5,150]],frameAt=t=>{for(let i=1;i<CLIP.length;i++)if(t<CLIP[i][0]){const[p,x]=CLIP[i-1],[q,y]=CLIP[i];return mix(x,y,(t-p)/(q-p))}return 150};
/* one of the cuts that fall inside the circle */
const rain=()=>{const p=N.p,i=N.n++,l=foes().filter(e=>!e.down&&hypot(e.x-p.x,e.z-p.z)<RS+e.r),e=l.length&&i%4===0?l[Math.random()*l.length|0]:null,q=rnd(0,6.28),r=RS*.94*Math.sqrt(rnd(0,1)),x=e?e.x+rnd(-.4,.4):p.x+cos(q)*r,z=e?e.z+rnd(-.4,.4):p.z+sin(q)*r,g=X.land(x,z,p.y),h=rnd(0,PI),t=rnd(.15,1.35),L=rnd(2.2,6.5),great=i%9===0?1.9:1;
 b.set(cos(h)*cos(t),sin(t),sin(h)*cos(t)).multiplyScalar(L*great);a.set(x,g+.05,z);/* it ends in the ground */X.cutLine(a.clone().addScaledVector(b,1.7),a.clone().addScaledVector(b,-.12),{d:.17,w:rnd(.05,.10)*great,c:X.WIND,wait:rnd(0,.03)});
 if(i%2===0||great>1)X.gashAt(x,z,g,atan2(cos(h),sin(h)),L*great*1.1,{w:rnd(.07,.16)*great,d:T_.end-F.t+rnd(1.5,5),run:.05});if(i%3===0||great>1)for(let j=0;j<(great>1?7:3);j++)I.bit(x,g+.1,z,b.x*rnd(-.6,.8)+rnd(-2,2),rnd(3,9),b.z*rnd(-.6,.8)+rnd(-2,2),{k:6,s:rnd(.06,.22)*great,l:1,d:rnd(.5,1.1),g:14,r:.8,c:X.EARTH[j%4]});
 for(const e of l)if(hypot(e.x-x,e.z-z)<e.r+1.1){struck(e,.5,rnd(-1,1),rnd(-1,1),.42,{quiet:i%2>0})}if(great>1)jolt(.12);if(i%9===0)ST.onHit?.(.7)};
/* what his face tells: he listens with closed eyes, then the wind looks out of him; a shout as the blade goes down and as the sky opens; at the end he is himself again */
const feel=t=>t<.4?look('keen'):t<T_.face+.45?look('calm',1):t<T_.stab-.22?look('wind',2):t<T_.rise+.6?look('howl',2):t<T_.quiet+.55?look(t<T_.quiet?'wind':'calm',t<T_.quiet?2:1):t<T_.quiet+.95?look('wind',2):t<T_.line?look('smirk',2):t<T_.open+.7?look('howl',2):t<T_.home-.9?look('keen',2):look('done');
const storming=dt=>{if(N.frame<8&&F.t>.06)pick(N.frame++);const t=F.t+=dt,D=I.DARK,G=I.GLOW,SH=X.SH,K=X.SKY,A1=P.act;P.x=N.x;P.y=N.y;P.z=N.z;P.v=P.vy=0;P.gr=true;P.swim=false;P.gl=false;P.a=N.a;ST.mdir=N.a;
 if(t<T_.quiet){A1.f=frameAt(t)}
 /* the lid of clouds closes over everything */K.k=ss(.2,3.4,t)*(1-ss(T_.end-1.6,T_.end-.1,t));mood((1-Math.exp(-dt*60))*ss(0,1.6,t)*(1-ss(T_.open,T_.open+.7,t)));
 G.k=t<T_.face+.45?0:t<T_.stab?min(1,(t-T_.face-.45)*6)*(t>T_.face+.6&&t<T_.face+.66?.2:1):t>T_.quiet+.55&&t<T_.line?min(1,(t-T_.quiet-.55)*5):0;G.s=.03;G.halo=true;feel(t);
 if(t>T_.stab&&!N.stab){N.stab=true;jolt(.4);still(.08);ST.onHit?.(2.4);X.RING.a=1;for(let i=0;i<(calm?10:60);i++){const q=i/60*6.28,w=rnd(6,16);I.bit(P.x+sin(q)*.6,P.y+.2,P.z+cos(q)*.6,sin(q)*w,rnd(.5,3),cos(q)*w,{k:i%2?6:3,s:i%2?rnd(.06,.16):.02,l:i%2?1:14,d:rnd(.4,.9),g:3,r:2.2,c:i%3?I.PALE:X.EARTH[1]})}
  for(let i=0;i<7;i++)X.gashAt(P.x+sin(P.a)*.9+sin(i*.9)*1.1,P.z+cos(P.a)*.9+cos(i*.9)*1.1,P.y,i*.9,rnd(1.5,2.6),{w:.08,d:9})}
 X.RING.k=1-(1-ss(T_.stab,T_.stab+1.1,t))**2;X.RING.a=t<T_.stab?0:1-ss(T_.over,T_.over+.5,t);
 SH.k=1-(1-ss(T_.rise-.05,T_.full-.2,t))**1.6;if(t>T_.rise&&t<T_.full){jolt(calm?0:.05);if(Math.random()<dt*2.4)SH.flash=.8}if(t>T_.rise+.75&&!N.said){N.said=true;SH.flash=1;ST.onDeed?.('Storm Shrine');ST.onHit?.(2)}
 if(t>T_.full&&t<T_.over){const u=(t-T_.full)/(T_.over-T_.full),due=(calm?40:250)*(u*u*.45+u*.55);while(N.n<due)rain();jolt(calm?0:.045+.05*u);if(Math.random()<dt*2.5)SH.flash=1}
 /* silence. The sword is home again */if(t>=T_.quiet&&t<T_.line){if(A1.n!=='rgather'){act('rgather',{f:16,hl:.001});setSword(0);SW.w=1}P.act.f=min(29.9,16+(t-T_.quiet)*9);if(!calm&&t>T_.quiet+.7)for(let i=0;i<2;i++){const q=rnd(0,6.28),r=rnd(1,2.2),h=rnd(-.3,.9);I.bit(SW.mid.x+cos(q)*r,SW.mid.y+h,SW.mid.z+sin(q)*r,-cos(q)*r*5,-h*5,-sin(q)*r*5,{k:3,s:.012,l:14,d:.19,g:0,r:0,c:I.PALE,dart:1})}}
 if(t>=T_.line&&!N.line){N.line=true;act('rdraw',{f:3,hl:.001});setSword(1);D.k=1;D.f=1.4;D.s=0;D.c.set(.5,.5);D.ang=-.16;D.line=.35;D.cut=0;still(calm?0:.1);ST.onHit?.(3)}
 if(t>=T_.line){D.line=t<T_.open?min(1,.35+(t-T_.line)*3):max(0,1-(t-T_.open)*2.6);D.cut=t<T_.open?0:ss(T_.open,T_.open+.42,t)*1.05;if(t>T_.open+.5){D.k=D.f=D.cut=D.line=0}
  if(!N.open&&t>=T_.open-.02){N.open=true;ST.onDrain?.(false);SH.flash=1.4;for(const e of foes())if(!e.down&&hypot(e.x-N.p.x,e.z-N.p.z)<RS+e.r+1)struck(e,12,(e.x-P.x)/(N.d+1),(e.z-P.z)/(N.d+1),2.4);const L=way(N.d+RS+16,N.a);if(L.length>3)X.gash(L,{w:.55,d:6.5,run:.25});jolt(.5);still(calm?0:.08);ST.onHit?.(3)}
  if(P.act.n==='rdraw'){P.act.f=min(29.5,P.act.f+dt*(P.act.f<7?16:9));if(t>T_.home-1.25){act('rslide',{f:13,hl:.12})}}else if(P.act.n==='rslide'){P.act.f=min(80,P.act.f+dt*40);const f=P.act.f;if(f>62&&!N.home){N.home=true;I.bit(SW.mid.x,SW.mid.y,SW.mid.z,0,0,0,{k:5,s:.3,l:1,d:.2,g:0,r:0,w:0,grow:1,c:I.PALE})}}
  SH.cut=ss(T_.open+.05,T_.open+1.6,t);SH.fade=ss(T_.open+.55,T_.open+2.0,t);K.open=ss(T_.open,T_.open+1.7,t)}
 /* sunlight pours through */N.sun=ss(T_.open+.15,T_.open+.9,t)*(1-ss(T_.end-.9,T_.end,t));if(t<T_.stab&&!calm&&Math.random()<dt*14){const q=rnd(0,6.28),r=rnd(1,5);I.bit(P.x+cos(q)*r,P.y+rnd(.6,3),P.z+sin(q)*r,rnd(-.3,.3),0,rnd(-.3,.3),{d:rnd(1.2,2),s:rnd(.05,.08),g:.45,r:2,l:2,c:t<1?I.PALE:I.STEEL})}
 if(t>=T_.end)wake()};
/* the light: grey, as if the storm had drunk the colours. It is pushed there anew in every frame, and drifts back by itself */
const GREY=Object.fromEntries(Object.entries({sun:'#dfe6f2',sky:'#8d96a8',ground:'#4c5260',top:'#3a4356',low:'#a3adbd',disc:'#e8eef8',ca:'#77818f',cb:'#4b5464'}).map(([k,q])=>[k,new T.Color(q)]));
const mood=k=>{if(k<=0)return;for(const n in GREY)now[n].lerp(GREY[n],k);now.sunI=mix(now.sunI,1.5,k);now.ambI=mix(now.ambI,1.15,k);now.hatch=mix(now.hatch,.85,k)};
/* shafts of light through the open sky */
const beams=()=>{const k=N.sun||0;if(F.on!=='shrine'||k<.01)return;for(let i=0;i<13;i++){const f=-34+i*8.5+3*sin(i*7),r=4*sin(i*2.4),w=(2.2+1.6*((i*.618)%1))*k;spotS(a,f,r,34);b.setFromMatrixColumn(cam.matrixWorld,0).setY(0).normalize().multiplyScalar(w);c.set(.12*sin(i),1,.10*cos(i*3)).multiplyScalar(52);I.piece(a,b,c,X.WARM,11,.42*k*(.8+.2*sin(ST.time*1.3+i)),i)}
 if(!calm&&Math.random()<.5){spot(a,rnd(-4,16),rnd(-9,9),rnd(1,8));I.bit(a.x,a.y,a.z,rnd(-.3,.3),rnd(-.6,0),rnd(-.3,.3),{k:2,s:rnd(.03,.07),l:1,d:rnd(1,2),g:0,r:.5,c:X.WARM})}};
/* the cameras */
const CP=V(0,0,0),CL=V(0,0,0);let fov=0;
/* every shot has several places to choose from, the best first. The one with the freest view of the points that matter is taken. They are looked at one by one in the silence at the beginning */
const F0=o=>spot(CP,...o),FS=o=>spotS(CP,...o),him=V(0,0,0),field=V(0,0,0),top=V(0,0,0),sideL=V(0,0,0),sideR=V(0,0,0),both=(l)=>l.flatMap(o=>[[o[0],o[1],o[2]],[o[0],-o[1],o[2]]]);
const round=(R,hs,gs)=>{const l=[];for(const h of hs)for(const g of gs)for(const r of R){const x=N.d+cos(g)*r,y=sin(g)*r;l.push([x,y*N.s,h])}return l};
const SEE=[()=>[F0,both([[4.2,2.2,1.2],[4.4,.8,1.4],[3.4,3,1.4],[4,1.4,2.2]]),[him]],()=>[F0,both([[4.6,2.1,.75],[4,3,.9],[5,.6,1.2],[4,3,2.4]]),[him]],()=>[FS,both([[15,3.4,1.6],[13,1.2,1.9],[17,6,3],[11,4,1.4],[9,2,1.2],[14,3,5]]),[him,top]],
 ()=>[F0,round([18,21,15],[8,12,17],[0,.35,-.35,.7,-.7,1.1,-1.1,1.5,-1.5]),[him,field,sideL,sideR,top],-1.5],()=>[F0,round([9,7.5],[1.4,2.6,4.5],[1.6,-1.6,1.1,-1.1,.6,-.6,2.2,-2.2]),[field,sideL,sideR],2.4],()=>[F0,both([[-3.4,1.5,1.5],[-3,2.4,2.4],[-2.4,1,1.9]]),[him]],()=>[F0,both([[2.3,1.5,.8],[2.6,.5,1],[1.8,1.9,1]]),[him]],()=>[FS,both([[6.8,2.6,.6],[7,.8,1],[5.4,3,1.2],[5,1.6,.8],[6,3,2.4]]),[him,top]]];
const choose=n=>{spot(him,0,0,1.5);field.copy(N.p);field.y+=1.8;top.copy(N.at);top.y+=19;const[at,l,q,go=0]=SEE[n]();let best=l[0],most=-9;l.forEach((o,i)=>{at(o);v.copy(CP);const g=max(H(v.x,v.z),WATER(v.x,v.z))+.4;if(v.y<g)v.y=g;let k=-.006*i;for(let j=0;j<(go?2:1);j++){if(j){/* where its drive ends */v.x+=sin(N.a)*go;v.z+=cos(N.a)*go}if(q.includes(sideL)){sideL.set(field.x-(v.z-field.z)*.35,field.y,field.z+(v.x-field.x)*.35);sideR.set(field.x*2-sideL.x,field.y,field.z*2-sideL.z)}for(const p of q)k+=clear(v,p,.3,p===top||q.length>2)*(p===top?.5:1)}if(k>most+.02){most=k;best=o}});return best};
const pick=n=>N.pick[n]??=choose(n);
const film=(cam,dt)=>{const t=F.t,E=(p,q)=>ss(p,q,t),lin=(p,q)=>max(0,min(1,(t-p)/(q-p))),s=N.s;
 const back=c.copy(cam.position).clone(),bq=cam.quaternion.clone();let z=46,roll=0,free=true;spot(CL,0,0,1.6);
 if(t<T_.face-.05){/* still. Nothing moves any more */const k=E(0,T_.face);const o=pick(0);spot(CP,o[0]*mix(1,.72,k),o[1]*mix(1,.7,k),mix(o[2],1.35,k));spot(CL,0,0,mix(1.15,1.4,k));z=mix(46,38,k)}
 else if(t<T_.stab-.28){/* his face behind the blade */const k=lin(T_.face-.05,T_.stab-.28);spot(CP,mix(1.6,1.3,k),mix(.78,.6,k),1.66);spot(CL,.1,.07,mix(1.68,1.70,k));z=mix(35,28,k)}
 else if(t<T_.rise+.12){/* down it goes */const k=lin(T_.stab-.28,T_.rise+.12);const o=pick(1);spot(CP,o[0],o[1],o[2]-.1*k);spot(CL,.6,0,.95);z=54}
 else if(t<T_.full+.25){/* the shrine rises behind him, and he grows small before it */const k=E(T_.rise+.1,T_.full+.15);const o=pick(2);spotS(CP,mix(3.6,o[0],k),mix(.6*Math.sign(o[1]),o[1],k),mix(.9,o[2],k));spotS(CL,mix(0,-6,k),0,mix(1.6,10.5,k));z=mix(52,66,k);free=false}
 else if(t<5.75){/* the whole field, with him and the shrine beyond it */const k=lin(T_.full+.25,5.75);const o=pick(3);spot(CP,o[0]-1.5*k,o[1]*(1-.15*k),o[2]-.8*k);spot(CL,N.d*.35,0,mix(5.6,5,k));z=62;roll=.03*s;free=false}
 else if(t<6.75){/* down among the cuts */const k=lin(5.75,6.75);const o=pick(4);spot(CP,o[0]+2.4*k,o[1],o[2]);CL.copy(N.p);CL.y+=1.7;z=mix(54,50,k);roll=-.07*s}
 else if(t<7.45){/* he has not moved */const k=lin(6.75,7.45);const o=pick(5);spot(CP,o[0]+.5*k,o[1],o[2]);spot(CL,6,-.4*s,1.6);z=60}
 else if(t<T_.quiet){/* from above */const k=lin(7.45,T_.quiet),q=N.a+(.6+.5*k)*s;CP.set(N.p.x+sin(q)*9,N.p.y+mix(22,26,k),N.p.z+cos(q)*9);CL.copy(N.p);z=58;roll=.12*s}
 else if(t<T_.line){/* his hand on the hilt, then his eyes */const k=E(T_.quiet,T_.line);const o=pick(6);if(t<T_.quiet+.55){CP.copy(SW.mid);spot(v,1.0,-.75,.12);CP.x+=v.x-N.x;CP.y+=.18;CP.z+=v.z-N.z;CL.copy(SW.mid);z=30}else{spot(CP,mix(o[0],1.7,k),mix(o[1],.85*Math.sign(o[1]||1),k),mix(1.15,1.05,k));head(CL);z=mix(36,25,k)}}
 else{/* low before him: behind him the shrine in two halves, and over it the sky opens */const k=E(T_.line,T_.end-.5);const o=pick(7);spotS(CP,o[0]+2.6*k,o[1]*(1+.25*k),o[2]+.5*k);spotS(CL,-7,0,mix(8.6,9.4,k));z=68;free=true}
 /* not through the ground and not through walls */const f=z>57&&t>T_.full&&t<T_.quiet?v.copy(N.p).setY(N.p.y+3):spot(v,0,0,1.5);if(free||t<T_.quiet){a.copy(CP).sub(f);const D=a.length();a.divideScalar(D);const q=castFar(f.x,f.y,f.z,a.x,a.y,a.z,D+.3);if(q<D+.3)CP.copy(f).addScaledVector(a,max(.9,q-.3))}CP.y=max(CP.y,H(CP.x,CP.z)+.28,WATER(CP.x,CP.z)+.3);
 cam.position.copy(CP);cam.up.set(0,1,0);cam.lookAt(CL);if(roll)cam.rotateZ(roll);let e=E(T_.end-.75,T_.end);if(e>0){/* the camera glides home, but if something stands in the way it cuts */N.way??=clear(back,CP.clone(),.4)>.97;if(!N.way)e=0}if(e>0){cam.position.lerp(back,e);cam.quaternion.slerp(bq,e);z=mix(z,fov,e)}if(abs(cam.fov-z)>.01){cam.fov=z;cam.updateProjectionMatrix()}
 if(shake>.002&&!calm){cam.position.x+=(Math.random()-.5)*shake*.8;cam.position.y+=(Math.random()-.5)*shake*.8}cam.updateMatrixWorld()};
const HINV=BQ[HEADI].clone().invert(),EYE=[V(-3.75,169.2,9.4),V(3.75,169.2,9.4)],q=new T.Quaternion();
const onHead=(o,p)=>{o.copy(p).sub(BP[HEADI]).applyQuaternion(q.copy(MQ[HEADI]).multiply(HINV)).add(MP[HEADI]).multiplyScalar(HS);const s=sin(P.a),k=cos(P.a),x=o.x,z=o.z;return o.set(P.x+x*k+z*s,P.y+o.y,P.z+z*k-x*s)},MIDE=V(0,168,6),head=o=>onHead(o,MIDE);
const wake=()=>{look('calm');I.GLOW.halo=false;F.on=null;F.held=false;P.act=null;ST.cine=null;N.sun=0;N.home=false;if(fov&&cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}Object.assign(I.DARK,{k:0,f:0,cut:0,line:0,s:0,ang:.32});I.GLOW.k=I.GLOW.mk=0;Object.assign(X.SH,{k:0,cut:0,fade:0});X.SKY.k=0;X.RING.a=0;setSword(0);ST.onDrain?.(false);ST.onFilm?.(false);ST.onNight?.(false);if(N.fpv)setView(true);size()};
const skip=()=>{if(F.t<1||F.t>T_.open)return;for(const e of foes())if(!e.down&&hypot(e.x-N.p.x,e.z-N.p.z)<RS+e.r)struck(e,16,(e.x-N.x)/(N.d+1),(e.z-N.z)/(N.d+1),2.4);wake()};

/* =============== WHAT THE REST OF THE GAME CALLS =============== */
const FN=[null,cuts,split,draw,shrine];
/* button i goes down. false when that is not possible now */
export const press=i=>{if(i===0){F.down=true;if(F.on){want=F.on!=='shrine'&&F.on!=='gather';return true}}else if(F.on==='shrine'){if(i===4)skip();return false}else if(F.held)return false;
 if(!able()||ST.open)return false;if(i&&(i===4?F.power<1:cd[i]>0)){ST.onNotYet?.(i);return false}if(P.gl&&i!==2)return false;
 const was=F.on;if(was)halt();P.flip=0;P.charge=0;want=false;if(!i){cut(0);return true}if(FN[i]()===false){/* what he broke off for it must not leave him standing like a statue */if(was&&!P.turn&&!P.roll&&!P.sit&&!P.climb){P.act=null}ST.onNotYet?.(i);return false}if(i<4)cd[i]=DEEDS[i].cool;return true};
export const release=i=>{if(i===0)F.down=false};
const halt=()=>{if(F.on==='cuts')I.DARK.k=I.DARK.f=I.DARK.s=0;F.on=null;F.held=false;F.high=false;F.click=0;if(P.hide)P.hide=false;for(const t of I.TRAIL)t.on=0};
/* whatever he is doing ends, gently. The sword stays in his hand for a moment, then he puts it back, also while he walks or runs */
export const stop=()=>{if(!F.on)return;if(F.on==='shrine'){wake();return}if(P.act&&!P.turn&&!P.roll&&!P.sit&&!P.climb)P.act=null;halt();want=false};
export const reset=()=>{stop();if(ST.cine===beholding){ST.cine=null;cam.fov=DC.fov;cam.updateProjectionMatrix()}want=F.down=false;setSword(0);look('calm');I.GLOW.halo=false;I.clearInk();X.clearFx();MILL.t=99;shake=0};
/* a jump breaks off the end of an attack, but not its beginning. true: the jump is swallowed */
export const hop=()=>{if(!F.on)return false;if(F.on==='shrine'){skip();return true}if(F.held)return true;if(F.on==='cut'&&done<CUT[F.k].at.length||F.on==='big'&&!done||F.on==='split'&&!done||F.on==='fall'||F.on==='cuts'&&!done)return true;stop();return false};
/* true while he moves by these rules but through the ordinary walking code */
export const steer=(dt,mx,mz,m)=>{last={mx,mz,m};if(P.gr)F.air=0;if(!F.on||F.held)return false;if(P.roll||P.turn||!P.act||P.swim&&P.gr){if(P.swim&&P.act&&!P.turn&&!P.roll)P.act=null;halt();return false}
 ({cut:cutting,gather:gathering,big:bigCut,cuts:shred,fall:falling,split:splitting,draw:()=>{if(P.act.f<82.5)drawing(dt);else stop()}})[F.on]?.(dt,m);return true};
export const hold=dt=>{if(!F.held)return false;if(F.on==='shrine')storming(dt);else if(F.on==='draw')drawing(dt);return F.held||F.on==='draw'};
export const zoom=()=>F.on==='gather'?.92:F.on==='fall'?1.5:F.on==='draw'?1.15:1;
/* where his hands are on the sword, clip by clip: which part of a clip is a way into the scabbard or out of it. All else rider-sword.js does by itself */
const lin=(p,q,x)=>max(0,min(1,(x-p)/(q-p))),IN={L:1,u:0};
const lead=dt=>{const A1=P.act;SW.two=0;if(!A1||!F.on)return null;const n=A1.n,f=A1.f,g=A1.age=(A1.age||0)+dt;
 if(n==='rgather'){if(!A1.from)return{...IN,w:F.on==='shrine'?1:min(1,g/.07)};return F.on==='draw'?{w:1,L:min(1,g/.08),u:1-lin(.07,.15,g)}:{w:1,L:lin(0,7,f),u:1-lin(7,13.6,f),lw:lin(0,5,f)}}
 if(n==='rdraw'&&F.on==='big'&&f<4.4)return{w:1,L:1-lin(3,4.4,f),u:lin(.5,3,f)};
 if(n==='rslide'){if(f<10)return null;const u=lin(31,62,f);return f<62?{w:1,L:lin(10,30,f),u:1-u*mix(.8,1,u),lw:lin(10,24,f)}:{...IN,w:1-lin(69,83,f)}}
 if(n==='rshrine'){SW.two=ss(54,60,f);if(f<37)return f<10?{...IN,w:lin(0,8,f)}:{w:1,L:1-lin(25,36,f),u:lin(10,25,f),lw:1-lin(24,34,f)}}
 if(n==='rsplit')SW.two=lin(1,5,f)*(1-lin(29,37,f));if(n==='rfall')SW.two=min(1,g/.1);SW.two*=1-ss(0,.4,SW.L);return null};
export const pose=dt=>{const d=lead(dt);SW.drive=d;if(P.edge||P.climb||P.ride||P.sit){if(SW.goal||SW.L<1||SW.u>0)setSword(0)}else if(F.on)SW.rest=1.1;else if(SW.goal&&!P.act&&(SW.rest-=dt*(P.gl||P.swim?5:1))<=0)SW.at=0;if(F.on!=='shrine')look(F.on&&(F.on==='big'&&done||F.on==='split'&&P.act?.f<34||F.on==='fall')?'shout':F.on||SW.L<.5?'keen':'calm');poseSword(dt,!F.on&&!P.act)};
/* the small click of the guard */
SW.onHome=()=>{I.bit(SW.mid.x,SW.mid.y,SW.mid.z,0,0,0,{k:5,s:.16,l:1,d:.14,g:0,r:0,w:0,grow:1,c:I.PALE})};
export const after=dt=>{for(let i=1;i<4;i++)if(cd[i]>0&&(cd[i]=max(0,cd[i]-dt))===0)ST.onReady?.(i);if(ST.mode==='play'&&!ST.open)charge(dt/55);if(MILL.t<9)MILL.t+=dt;
 placeSword();I.draw(0,SW.mid,SW.tip);if(I.GLOW.k>0)for(const s of[0,1])onHead(I.GLOW.eyes[s],EYE[s]);X.moveShrine(dt);I.moveInk(dt)};
const fx=dt=>{X.drawFx(dt);beams()};
export const view=cam=>{if(shake>.002){if(!calm&&!ST.cine&&!ST.FPV){cam.position.x+=(Math.random()-.5)*shake*.7;cam.position.y+=(Math.random()-.5)*shake*.7}shake*=.86}};
/* the strokes behind his blade are wind, not ink */
export const wind=on=>{const t=I.TRAIL[0];t.c=on?X.WIND:I.INK;t.k=on?8:0};
export const parts=()=>[...I.inkParts,...X.shrineParts()];
export const make=()=>{const l=X.makeFx();X.placeShrine(V(0,-500,0),0);I.MORE.push(fx);I.warm(...l);makeLooks()};
