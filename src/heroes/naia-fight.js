/* How Naia fights. Water follows the blades of her trident and goes on where they stop:
   Tidal Trident (held: she throws it, and it flies back to her hand), Whirlpool, Ocean Prison, Leviathan's Jaws, and the great one, the Drowned World.
   Every attack goes to the spot under the small mark in the middle of the picture (fight/aim.js); she turns there first.
   F.on names what she is doing, F.t how long. While F.held this file alone moves her. Metres in the world, clips at 30 frames a second */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V,calm,now} from '../world/palette.js';
import {cam} from '../world/ink.js';
import {A} from '../world/region.js';
import {H,WATER} from '../world/land.js';
import {push,lookRound,castFar,cast} from '../world/collide.js';
import {floorY,setView,size} from '../world/walk.js';
import {FOES,hitFoe} from '../world/yard.js';
import * as I from '../fight/ink.js';
import {AIM,aim,place} from '../fight/aim.js';
import * as W from './naia-water.js';
import {PL,openPool,BALL,LEV,OC,roll,moveBig,clearBig,bigParts} from './naia-big.js';
import {TRI,freeAt} from './naia-hold.js';
import {MOVES} from './naia-moves.js';
import * as L from './naia-leap.js';
const{rnd,few,land}=W;

export const DEEDS=[{id:'tide',name:'Tide',long:'Tidal Trident',cool:0},{id:'whirl',name:'Whirl',long:'Whirlpool',cool:9},{id:'prison',name:'Prison',long:'Ocean Prison',cool:9},{id:'jaws',name:'Jaws',long:"Leviathan's Jaws",cool:12},{id:'drown',name:'Drown',long:'The Drowned World',cool:0}];
export const cd=[0,0,0,0,0],F={on:null,t:0,held:false,power:1,down:false,k:0,air:0,g:0};
const able=()=>ST.mode==='play'&&!P.sea&&!P.ride&&!P.sit&&!P.edge&&!P.climb&&!(P.swim&&P.gr)&&!P.hide&&L.L.on!=='hang'&&L.L.on!=='fly'&&!L.L.hung||F.on;
export const state=()=>({cool:cd.slice(1,4),power:F.power,on:F.on,able:able()});
const charge=n=>{if(F.on!=='drown')F.power=min(1,F.power+n)},turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k,CHIP=[I.STRAW,I.WOOD];
const a=V(0,0,0),b=V(0,0,0),c=V(0,0,0),v=V(0,0,0),u=V(0,0,0),spot=V(0,0,0);
const act=(n,o)=>{P.turn=P.roll=null;TRI.drive=MOVES[n]?{keys:MOVES[n],f:o?.f||0,up:0,in:o?.in??.07}:null;return P.act={n,f:0,hl:.06,leg:P.gr?1:0,x:0,y:0,z:0,...o}};
/* the clip goes on, and the trident with it */
const go=(dt,rate,end)=>{const f=P.act.f=min(end-.02,P.act.f+dt*rate);if(TRI.drive)TRI.drive.f=f;P.act.leg=P.gr?1:0;return f};
let shake=0,last={m:0},want=false,done=0,dir=0;
const jolt=(k,p)=>{shake=max(shake,k*(p?1-ss(18,70,hypot(P.x-p.x,P.z-p.z)):1))},still=t=>{if(!calm)ST.still=max(ST.still||0,t)},foes=()=>A.id==='town'?FOES:[];
const struck=(e,dmg,dx,dz,f,o={})=>{if(!hitFoe(e,dmg,dx,dz,f))return false;charge(.035*dmg);if(o.quiet)return true;const s=e.big?1.25:.4,tx=cam.position.x-e.x,tz=cam.position.z-e.z,l=hypot(tx,tz)||1;a.set(e.x+tx/l*s,o.y??e.y+e.mid+rnd(-.3,.3),e.z+tz/l*s);I.strikeAt(a.x,a.y,a.z,dx,dz,f,CHIP[e.chips]);W.splashOut(a,8+6*f,3+1.5*f,{r:.1,vx:dx*3,vz:dz*3});return true};
const face=(dt,k=18)=>{const x=AIM.p.x-P.x,z=AIM.p.z-P.z;dir=hypot(x,z)>1.2?atan2(x,z):ST.yaw+PI;P.a=turn(P.a,dir,1-Math.exp(-dt*k));ST.mdir=dir};
/* how steeply she has to aim, for the points of the trident */
const steep=()=>{const y=AIM.p.y-P.y-1.25;return max(-32,min(38,atan2(y,max(1.5,hypot(AIM.p.x-P.x,AIM.p.z-P.z)))*57.3))};
const mild=dt=>{P.v*=Math.exp(-dt*(P.gr?8:1.4));if(!P.gr)P.vy=max(P.vy,-3)};

/* =============== TIDAL TRIDENT =============== at: the frame in which the water leaves the blades, next: from here the next can follow */
export const TIDE=[{n:'njab',f0:1,at:5.4,from:2.5,to:9,next:10,end:20},{n:'nsweep',f0:1.5,at:8,from:4,to:13.5,next:14,end:24},{n:'nslam',f0:2,at:13.2,from:8,to:15,next:25,end:38}],RATE=40;
/* what flies: a spear of water, or a crescent. It hits everybody on its way */
const SHOTS=[],shoot=(kind,o)=>{a.copy(TRI.tip);if(a.distanceTo(P)>5)a.set(P.x,P.y+1.3,P.z);c.set(P.x,P.y+1.3,P.z);const d=AIM.p.clone().sub(a);let len=max(.5,d.length());/* something close at hand lies behind the points already */if(d.x*sin(P.a)+d.z*cos(P.a)<.3){a.copy(c);d.copy(AIM.p).sub(a);len=max(.5,d.length())}d.normalize();if(!AIM.on)len=46;const k=cast(a.x,a.y,a.z,d.x,d.y,d.z,len);SHOTS.push({kind,p:a.clone(),from:c.clone(),d,len:min(len,k),wall:k<len-.3,at:0,sp:78,t:0,foe:AIM.on?.foe,hit:AIM.on||k<len,met:new Set,q:0,...o})};
const fly=dt=>{for(let i=SHOTS.length-1;i>=0;i--){const o=SHOTS[i],was=o.at;o.t+=dt;if(o.out===undefined){o.at=min(o.len,o.at+o.sp*dt);const q=u.copy(o.p).addScaledVector(o.d,o.at),h=hypot(o.d.x,o.d.z)||1;
  for(const e of foes()){if(e.down||o.met.has(e))continue;const x=e.x-o.from.x,z=e.z-o.from.z,t=(x*o.d.x+z*o.d.z)/(h*h);if(t<-.3||t>o.at+1+abs(o.p.distanceTo(o.from)))continue;const y=o.p.y+o.d.y*t;if(hypot(o.from.x+o.d.x*t-e.x,o.from.z+o.d.z*t-e.z)>e.r+o.r||y<e.y-.9||y>e.y+e.h+.9)continue;o.met.add(e);bite(e,o)}
  if(!calm)for(let j=0;j<2;j++)W.drop(q.x+rnd(-.2,.2),q.y+rnd(-.2,.2),q.z+rnd(-.2,.2),o.d.x*rnd(2,14),rnd(-1,3),o.d.z*rnd(2,14),rnd(.03,.07),.4);
  if(o.at>=o.len){o.out=0;if(o.foe&&!o.met.has(o.foe)&&!o.foe.down){o.met.add(o.foe);bite(o.foe,o)}if(o.hit){W.splashOut(q,14,5,{r:.2});I.bit(q.x,q.y,q.z,0,0,0,{k:5,s:.55,l:1,d:.15,g:0,r:0,w:0,grow:1,c:W.FOAM});const g=land(q.x,q.z,q.y);if(abs(g-q.y)<.8){W.crown(v.set(q.x,g,q.z),.4,.9);W.ripple(q.x,g,q.z,1.4)}}}}
  else if((o.out+=dt)>.16){SHOTS.splice(i,1);continue}
  shape(o)}};
const bite=(e,o)=>{const l=hypot(o.d.x,o.d.z)||1;struck(e,o.dmg,o.d.x/l,o.d.z/l,o.f);still(.03+.02*o.f);jolt(.04*o.f,e);ST.onHit?.(o.f)};
const QP=Array.from({length:17},()=>V(0,0,0)),shape=o=>{const al=o.out===undefined?1:1-o.out/.16,p=u.copy(o.p).addScaledVector(o.d,o.at);
 if(o.kind==='spear'){const l=min(o.at+.6,5.5);for(let s=0;s<3;s++){for(let j=0;j<12;j++){const k=j/11,g=k*9+s*2.1-ST.time*22,R=s?.15*sin(k*PI):0;v.crossVectors(o.d,c.set(0,1,0)).normalize();c.crossVectors(v,o.d);QP[j].copy(p).addScaledVector(o.d,-l*(1-k)).addScaledVector(v,cos(g)*R).addScaledVector(c,sin(g)*R)}I.strand(QP,12,k=>(s?.07:.17)*sin(min(1,k*.9+.02)*PI)**.6*(.4+k),s?W.LIGHT:W.SEA,al,12,s*3+ST.time*3)}W.blob(p,.15,al,W.FOAM)}
 else{v.crossVectors(o.d,c.set(0,1,0)).normalize();c.crossVectors(v,o.d).normalize();const s=o.s*ss(-.02,.12,o.t)*(1+.0*o.at);for(let k=0;k<3;k++){for(let j=0;j<17;j++){const g=(j/16*2-1)*1.25,r=s*(1-.14*k);QP[j].copy(p).addScaledVector(v,sin(g)*r).addScaledVector(c,sin(g)*r*o.q).addScaledVector(o.d,(cos(g)-1)*r*.9-k*.32)}I.strand(QP,17,k2=>s*(.20-.04*k)*sin(k2*PI)**.7+.01,[W.SEA,W.LIGHT,W.DEEP][k],al*(1-.15*k),12,k*3+ST.time*4)}}};
/* the way along the ground: over steps and slopes, but not through houses */
const way=(far,q,from=1.6)=>{const O=[],dx=sin(q),dz=cos(q);let y=P.y,n=max(4,Math.ceil(far/1.2));const wall=castFar(P.x,P.y+1.3,P.z,dx,0,dz,far+2);for(let i=0;i<=n;i++){const d=from+i*far/n;if(d>wall-.4)break;const x=P.x+dx*d,z=P.z+dz*d,g=max(floorY(x,z,y+.9,.4),WATER(x,z));if(g>y+2.2||g<y-6)break;y=g;O.push(V(x,g,z))}return O};
const breaker=()=>{const far=hypot(AIM.p.x-P.x,AIM.p.z-P.z),p=way(max(9,min(34,far+4)),dir),met=new Set,d=dir;a.copy(TRI.tip).setY(P.y);W.splash(a,.9);jolt(.13);still(.05);ST.onHit?.(1.4);if(p.length<3)return;
 roll({path:p,a:d,w:3.5,h:2.7,sp:19,step(s0,s1){const x0=p[0].x,z0=p[0].z,at=roll.at??V(0,0,0);for(const e of foes()){if(e.down||met.has(e))continue;const x=e.x-x0,z=e.z-z0,t=x*sin(d)+z*cos(d),s=x*cos(d)-z*sin(d);if(t<s0-1.2||t>s1+.9||abs(s)>e.r+3.3||abs(e.y-P.y)>7)continue;met.add(e);struck(e,3,sin(d),cos(d),1.9);jolt(.1,e);still(.03);ST.onHit?.(1.3)}
  if(!calm&&s1>s0){const k=s1;for(let i=0;i<3;i++){const s=rnd(-3.2,3.2),x=x0+sin(d)*(k+.6)+cos(d)*s,z=z0+cos(d)*(k+.6)-sin(d)*s;W.drop(x,land(x,z,P.y)+rnd(.1,2.2),z,sin(d)*rnd(4,14),rnd(1,5),cos(d)*rnd(4,14),rnd(.04,.11),.6)}}},
  end(q){W.splashOut(q,26,6,{r:2.4,vx:sin(d)*5,vz:cos(d)*5});W.ripple(q.x,q.y,q.z,4.4)}})};
const tide=k=>{const C=TIDE[k];F.on='tide';F.k=k;F.t=0;want=false;done=0;aim(false,ST.time);act(C.n,{f:C.f0,hl:.05});if(!P.gr&&F.air<5){F.air++;P.vy=max(P.vy,1.6)}/* a step towards somebody who stands near */{const l=hypot(AIM.p.x-P.x,AIM.p.z-P.z);F.step=AIM.on?.kind==='foe'&&P.gr&&l<5?max(0,l-2.2):0}for(const t of I.TRAIL)t.life=.24};
const tiding=(dt,m)=>{const C=TIDE[F.k],f=go(dt,RATE,C.end);F.t+=dt;aim(false,ST.time);face(dt,30);TRI.drive.up=F.k===2?0:steep()*ss(1,5,f)*(1-ss(C.next,C.end-2,f));mild(dt);if(F.step>0&&f<C.at&&P.gr){P.v=min(9,F.step*8)}else F.step=0;
 I.TRAIL[0].on=f>C.from&&f<C.to?1:0;if(!done&&f>=C.at){done=1;if(F.k===0)shoot('spear',{r:.35,dmg:1,f:.9,sp:88});else if(F.k===1)shoot('arc',{r:1.4,s:2.2,q:.10,dmg:1.2,f:1.1,sp:64});else breaker()}
 if(f>=C.next){if(want){tide((F.k+1)%3);return}if(F.down&&F.k<2){gather();return}if(m>.3&&f>C.next+3||f>=C.end-.1)stop()}};

/* =============== SHE THROWS IT =============== */
const TH={on:null,t:0,from:V(0,0,0),to:V(0,0,0),d:V(0,0,1),met:new Set};
const gather=()=>{F.on='gather';F.t=0;F.g=0;aim(false,ST.time);act('nthrow',{f:2,hl:.08})};
const gathering=(dt,m)=>{F.t+=dt;if(!F.go&&!F.down&&P.act.f>=11.5)F.go=true;const f=go(dt,F.go?80:60,F.go?31:12.02);aim(false,ST.time);face(dt,F.go?34:14);mild(dt);TRI.drive.up=steep()*.8;F.g=min(1,F.g+dt/.6);
 if(!F.go&&!calm)for(let i=0;i<2;i++){const k=rnd(0,1),q=ST.time*13+k*9+i*PI,r=.22+.1*sin(k*7);a.lerpVectors(TRI.butt,TRI.tip,k);W.drop(a.x+cos(q)*r,a.y+sin(q)*r,a.z+sin(q)*r,TRI.dir.x*5,TRI.dir.y*5,TRI.dir.z*5,rnd(.03,.06)*(.5+F.g),.22,{g:0})}
 if(F.go&&f>=15){F.go=false;hurl();F.on='thrown';F.t=0}};
const hurl=()=>{aim(true,ST.time);const t=TRI;TH.on='out';TH.t=0;TH.g=F.g;TH.met=new Set;TH.from.copy(t.tip);if(TH.from.distanceTo(P)>5)TH.from.set(P.x,P.y+1.6,P.z);TH.to.copy(AIM.on?AIM.p:a.copy(TH.from).addScaledVector(AIM.dir,48));TH.d.copy(TH.to).sub(TH.from);TH.len=max(.5,TH.d.length());TH.d.normalize();TH.stuck=!!AIM.on;t.free=true;t.held=false;freeAt(TH.from,TH.d);ST.onHit?.(.8);jolt(.05)};
const thrown=(dt,m)=>{F.t+=dt;const f=go(dt,34,31);mild(dt);face(dt,10);if(f>=30.9||f>20&&m>.3)stop(true)};
/* it is back in her hand, at once if need be: then it was water on the way */
const home=()=>{if(!TH.on)return;const near=TH.on==='back'&&TH.near;TH.on=null;TRI.free=false;TRI.held=true;TRI.k=near?1:0};
const through=(p,r)=>{for(const e of foes()){if(e.down||TH.met.has(e)||hypot(e.x-p.x,e.z-p.z)>e.r+r||p.y<e.y-.7||p.y>e.y+e.h+.7)continue;TH.met.add(e);struck(e,TH.on==='out'?2.5+1.5*TH.g:2,TH.d.x,TH.d.z,1.3);still(.04);jolt(.08,e);ST.onHit?.(1.3)}};
const flight=dt=>{if(!TH.on)return;if(P.gl||P.edge||P.climb||P.sea||P.ride||P.sit||P.swim&&P.gr){home();return}TH.t+=dt;const o=TH;
 if(o.on==='out'){const s=min(o.len,o.t*82),n=4;for(let i=1;i<=n;i++)through(a.copy(o.from).addScaledVector(o.d,mix(o.was||0,s,i/n)),.7);o.was=s;a.copy(o.from).addScaledVector(o.d,s);freeAt(a,o.d,o.t*26);wake(a,o.d,3);if(s>=o.len){o.on='stop';o.t=0;o.was=0;W.splashOut(a,24,6);const g=land(a.x,a.z,a.y);if(o.stuck&&abs(g-a.y)<1)W.splash(v.set(a.x,g,a.z),.9);if(o.stuck){I.bit(a.x,a.y,a.z,0,0,0,{k:5,s:.7,l:1,d:.16,g:0,r:0,w:0,grow:1,c:W.FOAM});jolt(.07,a)}}}
 else if(o.on==='stop'){freeAt(a.copy(o.to).addScaledVector(o.d,o.stuck?.25:0),o.d,o.len/82*26);if(o.t>.13){o.on='back';o.t=0;o.met=new Set;o.to.copy(a);o.side=Math.random()<.5?1:-1}}
 else{/* home in a wide curve, butt first, as if the water drew it */const D=.18+o.len/62,k=min(1,o.t/D),e=k*k*(1.6-.6*k);b.set(P.x+cos(P.a)*.34+sin(P.a)*.3,P.y+1.0,P.z-sin(P.a)*.34+cos(P.a)*.3);v.set(-o.d.z,.25,o.d.x).multiplyScalar(o.side*min(5,o.len*.16)*sin(e*PI));v.y=abs(v.y);a.lerpVectors(o.to,b,e).add(v);u.copy(a).sub(o.prev??o.to);(o.prev??=V(0,0,0)).copy(a);through(a,.8);c.copy(a).sub(b).setY(0);if(c.lengthSq()<.5)c.set(sin(P.a),.1,cos(P.a));c.normalize().lerp(v.set(sin(P.a),.25,cos(P.a)).normalize(),ss(.7,1,k)).normalize();freeAt(v.copy(a).addScaledVector(c,1.3),c,o.t*18*(1-ss(.75,1,k)));wake(a,u.multiplyScalar(-1).normalize(),2);if(k>=1){o.near=true;home();o.prev=null;W.splashOut(b,8,2.5);ST.onHit?.(.4)}}};
const wake=(p,d,n)=>{const m=TH.trail??=[];m.unshift(p.clone());if(m.length>14)m.pop();if(!calm)for(let i=0;i<n;i++)W.drop(p.x+rnd(-.2,.2)-d.x*rnd(0,1.5),p.y+rnd(-.2,.2)-d.y*rnd(0,1.5),p.z+rnd(-.2,.2)-d.z*rnd(0,1.5),rnd(-2,2)+d.x*6,rnd(-1,3),rnd(-2,2)+d.z*6,rnd(.03,.08),.45)};
const tails=()=>{const m=TH.trail;if(!m||m.length<4){if(m&&!TH.on)TH.trail=null;return}if(!TH.on||TH.on==='stop')m.pop();const n=m.length;if(n<4)return;for(let s=0;s<3;s++){for(let j=0;j<n;j++){const q=m[j],r=m[min(n-1,j+1)],k=j/(n-1);v.copy(q).sub(r);if(v.lengthSq()<1e-6)v.set(0,0,1);v.normalize();c.crossVectors(v,b.set(0,1,0)).normalize();b.crossVectors(c,v);const g=j*.9+s*2.1-ST.time*24,R=.30*sin(min(1,k+.1)*PI);(WP[j]??=V(0,0,0)).copy(q).addScaledVector(c,cos(g)*R).addScaledVector(b,sin(g)*R)}I.strand(WP,n,k=>(s?.10:.20)*(1-k)**.7+.005,s%2?W.LIGHT:W.SEA,.95,12,s*3-ST.time*3)}},WP=[];

/* =============== WHIRLPOOL =============== */
const WH={on:false,t:0,p:V(0,0,0),r:6.4,list:[]},SPIN=3.3;
const whirl=()=>{place(spot,42,ST.time);AIM.p.copy(spot);done=0;F.t=0;const h=P.gr?0:P.y-floorY(P.x,P.z,P.y,.4);if(!P.gr&&h>2){F.on='fall';P.gl=false;P.vy=max(-3,min(P.vy,4));act('nfall',{leg:0,hl:.1,in:.1})}else{F.on='whirl';act('nstrike',{f:1,hl:.05})}return true};
/* out of the air she comes down with the points first, and it opens round her */
const falling=dt=>{const t=F.t+=dt;P.act.f=(P.act.f+dt*24)%20;TRI.drive.f=P.act.f;P.act.leg=0;P.leap=null;P.gl=false;AIM.p.copy(spot);face(dt,14);P.v+=(1.5-P.v)*min(1,dt*3);if(!P.gr)P.vy=t<.16?mix(P.vy,2,min(1,dt*10)):max(-52,P.vy-dt*130);if(!calm&&t>.15)for(let i=0;i<2;i++)W.drop(P.x+rnd(-.5,.5),P.y+rnd(0,1.5),P.z+rnd(-.5,.5),0,rnd(2,7),0,rnd(.04,.09),.5,{g:0});
 if(P.swim&&P.gr){stop();return}if(P.gr){P.v=0;P.imp=0;F.on='bury';F.t=0;act('nbury',{f:0,hl:.02,in:.02});spot.set(P.x,P.y,P.z);W.splash(spot,1.6);jolt(.2);still(.05);ST.onHit?.(1.8);burst()}else if(t>6)stop()};
const burst=()=>{release_(WH.list);WH.on=true;WH.t=0;WH.p.copy(spot);WH.list=[];WH.tick=0;WH.shut=false;openPool(WH.p,WH.r);W.splash(WH.p,1.5);jolt(.1,WH.p)};
const release_=l=>{for(const e of l){e.pull=null;e.rest=0}l.length=0};
const whirling=(dt,m)=>{F.t+=dt;const f=go(dt,P.act.f<12?34:30,44);AIM.p.copy(spot);face(dt,22);mild(dt);I.TRAIL[0].on=f>7&&f<13?1:0;
 if(!done&&f>=12){done=1;a.copy(TRI.butt).setY(P.y);W.splash(a,.8);jolt(.12);still(.04);ST.onHit?.(1.2);/* it runs under the ground to the spot */const from=a.clone(),to=spot.clone(),l=max(1,from.distanceTo(to));if(l>4){const at=(k,o)=>{o.lerpVectors(from,to,k);o.y=land(o.x,o.z,mix(from.y,to.y,k))+.12};W.stream({at,len:l,d:.10+l/110,n:3,w:.34,r:.3,long:7});F.wait=.08+l/120}else F.wait=.05}
 if(done&&F.wait>0&&(F.wait-=dt)<=0)burst();if(f>22&&F.wait<=0&&(m>.3||want)||f>=43.9)stop()};
const burying=(dt,m)=>{F.t+=dt;const f=go(dt,30,46);mild(dt);if(f>20&&(m>.3||want)||f>=45.9)stop()};
const pool=dt=>{if(F.on==='drown'&&N.crash){PL.k=ss(T_.crash-.05,T_.crash+.4,F.t)*(1-ss(T_.crash+.9,T_.end-.5,F.t));return}if(!WH.on){PL.k=max(0,PL.k-dt*3);return}const t=WH.t+=dt,p=WH.p,R=WH.r+2.5;PL.k=ss(0,.45,t)*(1-ss(SPIN,SPIN+.45,t));
 if(t<SPIN){for(const e of foes())if(!e.pull&&!e.held&&hypot(e.x-p.x,e.z-p.z)<R+e.r&&abs(e.y-e.up-p.y)<4){e.pull={r:hypot(e.x-p.x,e.z-p.z),q:atan2(e.z-p.z,e.x-p.x),i:WH.list.length};WH.list.push(e)}
  const k=ss(.1,.8,t);WH.list.forEach((e,i)=>{const o=e.pull;if(!o)return;const r1=e.big?.9:.75+.45*(i%3);o.r+=(r1-o.r)*(1-Math.exp(-dt*(e.big?1.3:2.1)*k));o.q-=dt*k*(e.big?1.1:min(6.5,5.5/(.6+o.r*.35)));e.x=p.x+cos(o.q)*o.r;e.z=p.z+sin(o.q)*o.r;e.rest=0;e.up=e.big?0:.10+.10*sin(t*6+i*2);e.a-=dt*k*(e.big?.8:3.2);/* leaning inwards, with the turn */e.lx=mix(e.lx,-cos(o.q)*.34+sin(o.q)*.2,min(1,dt*8));e.lz=mix(e.lz,-sin(o.q)*.34-cos(o.q)*.2,min(1,dt*8))});
  if((WH.tick+=dt)>.5){WH.tick=0;for(const e of WH.list)struck(e,.55,0,0,.1,{quiet:true});if(WH.list.length)ST.onHit?.(.4)}
  if(!calm)for(let i=0;i<3;i++){const q=rnd(0,6.28),r=WH.r*rnd(.6,1);W.drop(p.x+cos(q)*r,land(p.x+cos(q)*r,p.z+sin(q)*r,p.y)+.5,p.z+sin(q)*r,sin(q)*6-cos(q)*2,rnd(1,4),-cos(q)*6-sin(q)*2,rnd(.04,.09),.6)}}
 else if(!WH.shut){/* and up it goes */WH.shut=true;W.crown(p,1.3,4.6,{wide:.18,n:12});W.crown(p,2.4,2.4,{wait:.05});W.splashOut(p,46,9,{r:1.2,up:1.6});W.ripple(p.x,p.y,p.z,6);jolt(.16,p);still(.04);ST.onHit?.(1.6);const l=[...WH.list];release_(WH.list);for(const e of l){const x=e.x-p.x,z=e.z-p.z,r=hypot(x,z)||1;struck(e,2.5,x/r,z/r,1.5);if(!e.big&&!e.down)e.vy=5.5}}
 if(t>SPIN+.5){WH.on=false;release_(WH.list)}};

/* =============== OCEAN PRISON =============== */
const PR={on:false,t:0,e:null,p:V(0,0,0),y:0,r:1.45};
const prison=()=>{aim(true,ST.time);let e=AIM.on?.foe??null;place(spot,46,ST.time);if(!e)for(const o of foes())if(!o.down&&!o.pull&&hypot(o.x-spot.x,o.z-spot.z)<2.6+o.r&&(!e||hypot(o.x-spot.x,o.z-spot.z)<hypot(e.x-spot.x,e.z-spot.z)))e=o;if(e)spot.set(e.x,e.y-e.up,e.z);let_go();F.on='prison';F.t=0;done=0;Object.assign(PR,{on:true,t:-1,e,r:e?.big?3.9:1.5,st:0});PR.p.copy(spot);AIM.p.copy(spot);act('nprison',{f:1,hl:.06});TRI.drive=null;return true};
const let_go=()=>{if(PR.e){PR.e.pull=null;PR.e.held=false;PR.e.rest=0}PR.on=false;PR.e=null;BALL.k=0;BALL.tight=0};
const jailing=(dt,m)=>{F.t+=dt;const f=go(dt,P.act.f<14?34:P.act.f<44?24:30,70);AIM.p.copy(spot);face(dt,18);mild(dt);if(!done&&f>=8){done=1;const p=PR.p;PR.t=0;W.splash(p,PR.e?.big?2:1);a.set(P.x-cos(P.a)*.3+sin(P.a)*.6,P.y+1.2,P.z+sin(P.a)*.3+cos(P.a)*.6);const from=a.clone(),to=p.clone().setY(p.y+1),l=max(1,from.distanceTo(to));W.stream({at:(k,o)=>{o.lerpVectors(from,to,k);o.y+=sin(k*PI)*min(1.2,l*.08)},len:l,d:.1+l/120,n:2,w:.13,r:.16,long:5});ST.onHit?.(.6);if(PR.e){PR.e.held=true;PR.e.pull={}}}
 if(done===1&&f>=47.5){done=2;pop()}if(f>56&&(m>.3||want)||f>=69.9)stop()};
const cage=dt=>{if(!PR.on||PR.t<0)return;const t=PR.t+=dt,e=PR.e,h=e?.big?1.5:2.5,k=ss(0,.9,t),y=h*k+.10*sin(t*3)*k,r=PR.r;BALL.k=min(1,t*6);const g=F.on==='prison'?ss(44,47.5,P.act?.f??0):0;BALL.tight=g;BALL.r=r*(.55+.45*ss(0,.25,t))*(1-.14*g);BALL.p.set(PR.p.x,PR.p.y+y+(e?e.h*.5:1.1),PR.p.z);
 if(e){e.x=PR.p.x;e.z=PR.p.z;e.up=y;e.rest=0;e.a+=dt*1.1*k;e.lx=mix(e.lx,.34*sin(t*1.9),min(1,dt*4));e.lz=mix(e.lz,.34*cos(t*1.5),min(1,dt*4))}
 if(!calm){if(Math.random()<dt*26){const q=rnd(0,6.28);W.drop(BALL.p.x+cos(q)*r*.6,BALL.p.y-r*.9,BALL.p.z+sin(q)*r*.6,0,-.5,0,rnd(.04,.08),.7)}/* air goes up in it */if(Math.random()<dt*16)I.bit(BALL.p.x+rnd(-.5,.5)*r,BALL.p.y-r*.5,BALL.p.z+rnd(-.5,.5)*r,0,rnd(1,2),0,{k:13,s:rnd(.03,.07),l:1,d:.5,g:0,r:0,w:0,c:W.FOAM})}
 if(t>4)pop()};
const pop=()=>{if(!PR.on)return;const e=PR.e,p=BALL.p.clone(),r=PR.r;let_go();W.splashOut(p,70,10*Math.sqrt(r/1.5),{r:r*.5,up:.9});W.splashOut(p,30,7,{r:r*.5,up:-1.2});I.bit(p.x,p.y,p.z,0,0,0,{k:5,s:r*1.5,l:1,d:.17,g:0,r:0,w:0,grow:1,c:W.FOAM});for(let i=0;i<9;i++){const q=i/9*PI*2;W.crown(p,r*.5,r*1.2,{nx:cos(q)*.9,nz:sin(q)*.9,n:5,wide:.8});if(i>2)break}W.splash(PR.p,1.3*r/1.5,{wait:.1});W.ripple(PR.p.x,PR.p.y,PR.p.z,5);jolt(.2,p);still(.08);ST.onHit?.(2);
 for(const o of foes()){const x=o.x-p.x,z=o.z-p.z,d=hypot(x,z);if(o===e){const q=dir+rnd(-.3,.3);struck(o,o.big?8:5,sin(q),cos(q),1.8);if(!o.big)o.vy=-3}else if(d<r+3.2+o.r&&abs(o.y-PR.p.y)<4)struck(o,2.5,x/(d||1),z/(d||1),1.6)}};

/* =============== LEVIATHAN'S JAWS =============== */
const JW={on:false,t:0,p:V(0,0,0),list:[],s:1,bit:false};const JT={up:.40,bite:.95,down:1.15,end:1.75};
const jaws=()=>{aim(true,ST.time);const e=AIM.on?.foe;place(spot,50,ST.time);if(e)spot.set(e.x,e.y-e.up,e.z);AIM.p.copy(spot);F.on='jaws';F.t=0;done=0;act('njaws',{f:1,hl:.06});return true};
const ripping=(dt,m)=>{F.t+=dt;const f=go(dt,P.act.f<16?34:P.act.f<32?24:30,56);AIM.p.copy(spot);face(dt,20);mild(dt);I.TRAIL[0].on=f>10&&f<17||f>32&&f<38?1:0;
 if(!done&&f>=9){done=1;a.copy(TRI.tip).setY(P.y);W.splash(a,.7);jolt(.1);ST.onHit?.(.9);/* the ground over it trembles */rumble()}if(f>42&&(m>.3||want)||f>=55.9)stop()};
const rumble=()=>{release_(JW.list);Object.assign(JW,{on:true,t:0,bit:false,out:false});JW.p.copy(spot);const big=foes().some(e=>e.big&&!e.down&&hypot(e.x-spot.x,e.z-spot.z)<3.2);JW.s=big?1.55:1;LEV.p.copy(spot);LEV.s=JW.s;LEV.a=dir+PI/2;LEV.spin=0;W.ripple(spot.x,spot.y,spot.z,3.6*JW.s,{d:.5});W.ripple(spot.x,spot.y,spot.z,2.4*JW.s,{wait:.1})};
const beast=dt=>{if(!JW.on){LEV.k=0;return}const t=JW.t+=dt,p=JW.p,s=JW.s,T0=.16;if(t<T0){LEV.k=0;if(!calm)for(let i=0;i<4;i++){const q=rnd(0,6.28),r=rnd(0,2.6)*s;W.drop(p.x+cos(q)*r,p.y+.1,p.z+sin(q)*r,0,rnd(2,6),0,rnd(.05,.1),.5)}return}
 if(!JW.out){JW.out=true;W.crown(p,2.1*s,3.4*s,{wide:.5});W.splashOut(p,56,10,{r:1.8*s,up:1.4});W.ripple(p.x,p.y,p.z,6*s);jolt(.28,p);still(.05);ST.onHit?.(2);for(const e of foes())if(!e.down&&!e.held&&hypot(e.x-p.x,e.z-p.z)<2.3*s+e.r*.6&&abs(e.y-p.y)<5){e.pull={x:e.x-p.x,z:e.z-p.z};JW.list.push(e)}}
 const rise=ss(T0,JT.up+.12,t),fall=ss(JT.down,JT.end-.1,t),top=2.9;LEV.k=1-ss(JT.end-.15,JT.end,t);LEV.y=mix(-7.5,top,1-(1-rise)**1.6)+.25*sin(max(0,t-JT.up)*7)*(1-fall)-13*fall*fall;LEV.spin=.35*(t-T0);LEV.jaw=t<JT.bite-.09?.55+.55*rise+.05*sin(t*22):1.1*(1-ss(JT.bite-.09,JT.bite,t));
 for(const e of JW.list){if(!e.pull)continue;const h=max(0,(LEV.y+.5)*s*(e.big?.35:1));e.up=min(e.big?1.6:4,h);const k=1-.75*rise;e.x=p.x+e.pull.x*k;e.z=p.z+e.pull.z*k;e.rest=0;e.lx=mix(e.lx,.5*sin(t*17+e.x),.3);e.lz=mix(e.lz,.5*cos(t*15),.3)}
 if(!JW.bit&&t>=JT.bite){JW.bit=true;const q=c.set(p.x,p.y+(LEV.y+2.4)*s,p.z).clone();I.bit(q.x,q.y,q.z,0,0,0,{k:5,s:2.3*s,l:1,d:.16,g:0,r:0,w:0,grow:1,c:W.FOAM});W.splashOut(q,64,11,{r:.9,up:.8});jolt(.4,p);still(.11);ST.onHit?.(3);const l=[...JW.list];release_(JW.list);for(const e of l)struck(e,e.big?13:9,sin(dir)*.5,cos(dir)*.5,e.big?2:.8);for(const e of foes())if(!l.includes(e)&&hypot(e.x-p.x,e.z-p.z)<5*s){const x=e.x-p.x,z=e.z-p.z,r=hypot(x,z)||1;struck(e,2,x/r,z/r,1.6)}}
 if(!calm)for(let i=0;i<3;i++){const q=rnd(0,6.28),r=1.9*s;W.drop(p.x+cos(q)*r,p.y+rnd(.1,.8),p.z+sin(q)*r,cos(q)*rnd(1,4),rnd(2,6),sin(q)*rnd(1,4),rnd(.05,.12),.6)}
 if(!JW.fell&&fall>.45){JW.fell=true;W.splash(p,2*s);jolt(.15,p)}if(t>=JT.end){JW.on=JW.fell=false;LEV.k=0;release_(JW.list);W.ripple(p.x,p.y,p.z,5*s)}};

/* =============== THE DROWNED WORLD ===============
   seconds: 0 the trident goes up, 1.2 the sea comes out of the ground and rises over everything, 3.5 they float, 4.0 she swims, 7.8 she hangs high above them, 8.9 the sea comes down, 11.4 it is gone */
const T_={rise:1.15,full:3.5,swim:4.0,up:7.75,fall:8.95,crash:9.38,end:11.9},RS=17,DEEP_=13.5;
const N={p:V(0,0,0),x:0,y:0,z:0,a:0,list:[],pick:[],end:V(0,0,0)};
const at=(o,f,r,h)=>{const s=sin(N.a),k=cos(N.a);return o.set(N.x+s*f-k*r,N.y+h,N.z+k*f+s*r)},atP=(o,f,r,h)=>{const s=sin(N.a),k=cos(N.a);return o.set(N.p.x+s*f-k*r,N.p.y+h,N.p.z+k*f+s*r)};
const clear=(p,q)=>{v.copy(p).sub(q);const D=v.length();v.divideScalar(D);return min(D,castFar(q.x,q.y,q.z,v.x,v.y,v.z,D))/D};
const drown=()=>{if(!P.gr||P.swim){ST.onSay?.('The Drowned World needs firm ground under her feet');return false}place(N.p,46,ST.time);let x=N.p.x-P.x,z=N.p.z-P.z;const l=hypot(x,z);dir=l>1?atan2(x,z):ST.yaw+PI;release_(WH.list);WH.on=false;let_go();if(l<9){x=sin(dir)*9;z=cos(dir)*9;const w=castFar(P.x,P.y+1.5,P.z,sin(dir),0,cos(dir),9);const r=w<9?max(0,w-1):9;N.p.set(P.x+sin(dir)*r,0,P.z+cos(dir)*r);N.p.y=land(N.p.x,N.p.z,P.y)}
 F.on='drown';F.t=0;F.held=true;F.power=0;P.v=0;P.charge=0;Object.assign(N,{x:P.x,y:P.y,z:P.z,a:dir,fpv:ST.FPV,frame:0,pick:[],way:null,curve:null,said:false,crash:false,st:0,hit:0,fov:cam.fov,hist:[]});if(ST.FPV)setView(false);P.a=dir;lookRound(N.p.x,N.p.y+6,N.p.z,70);
 N.list=foes().filter(e=>!e.down&&hypot(e.x-N.p.x,e.z-N.p.z)<RS+e.r&&abs(e.y-N.p.y)<8);/* she comes down in their middle if one can stand there */{const o={x:N.p.x,y:0,z:N.p.z};o.y=floorY(o.x,o.z,N.p.y+.5,.5);N.end.set(o.x,o.y,o.z);const s={x:o.x,y:o.y,z:o.z};const moved=push(s);if(moved>.05||WATER(o.x,o.z)>o.y+.4||abs(o.y-N.p.y)>1||N.list.some(e=>hypot(e.x-o.x,e.z-o.z)<e.r+.5))N.end.set(N.x,N.y,N.z);if(hypot(N.end.x-N.x,N.end.z-N.z)>1)for(const[f,r]of[[0,0],[-2,2],[-2,-2],[-4,0]]){atP(a,f,r,0);if(!N.list.some(e=>hypot(e.hx-a.x,e.hz-a.z)<e.r+.9)){const y=floorY(a.x,a.z,N.p.y+.5,.5),w={x:a.x,y,z:a.z};if(push(w)<.05&&abs(y-N.p.y)<1.2){N.end.set(a.x,y,a.z);break}}}}
 OC.p.copy(N.p);OC.p.y=min(N.p.y,N.y)-.2;OC.y=-.5;OC.k=0;OC.rays=0;act('ncall',{f:0,hl:.14,in:.14});P.gl=false;ST.onFilm?.(true);ST.cine=film;return true};
/* where she swims: through every one of them, and where there are too few through empty water */
const course=()=>{const Q=[],c0=N.p,l=[...N.list].sort((p,q)=>p.big-q.big).slice(0,8),pts=l.map(e=>V(e.fx0,c0.y+0,e.fz0).setY(e.fy0+(e.big?3.2:1.1)));l.forEach((e,i)=>{if(e.big){const x=c0.x-e.fx0,z=c0.z-e.fz0,r=hypot(x,z)||1;pts[i].x+=x/r*2.5;pts[i].z+=z/r*2.5}});for(let i=pts.length;i<7;i++){const q=i*2.4+1,r=5+3*((i*.618)%1);pts.push(V(c0.x+cos(q)*r,c0.y+2.4+4.5*((i*.37+.2)%1),c0.z+sin(q)*r))}
 /* always on to one on the other side, so that she crosses the whole field each time */let p=V(P.x,P.y+1,P.z);Q.push(p.clone());while(pts.length){let b_=0,m=-1;pts.forEach((q,i)=>{const d=abs(hypot(q.x-p.x,q.z-p.z)-10);if(m<0||d<m){m=d;b_=i}});p=pts.splice(b_,1)[0];const o=Q.at(-1);/* not through walls */if(clear(p,o)<.98)continue;Q.push(p)}const e=V(c0.x,c0.y+6.5,c0.z);Q.push(e);N.curve=new T.CatmullRomCurve3(Q,false,'catmullrom',.55);N.curve.arcLengthDivisions=240;N.len=N.curve.getLength();
 N.meet=N.list.map(e=>{let b_=0,m=99;for(let i=0;i<=120;i++){const q=N.curve.getPointAt(i/120);const d=hypot(q.x-e.fx0,q.z-e.fz0);if(d<m){m=d;b_=i/120}}return{e,u:b_,d:m}})};
MOVES.nswim=[[0,3,52,20,0,0,-6,-42,0],[60,3,52,20,0,0,-6,-42,0]];
const SWIMF=62,bubbles=(n,r)=>{for(let i=0;i<few(n);i++){const q=rnd(0,6.28),k=Math.sqrt(rnd(0,1))*r;I.bit(N.p.x+cos(q)*k,N.p.y+rnd(.1,DEEP_*.7),N.p.z+sin(q)*k,rnd(-.3,.3),rnd(1,2.6),rnd(-.3,.3),{k:13,s:rnd(.04,.13),l:1,d:rnd(.7,1.6),g:-.6,r:.5,w:0,c:W.FOAM})}};
const drowning=dt=>{if(N.frame<5&&F.t>.05)pick(N.frame++);const t=F.t+=dt;P.v=P.vy=0;P.swim=P.gl=false;const E=(p,q)=>ss(p,q,t);
 OC.k=E(T_.rise,T_.rise+.35)*(1-E(T_.crash+.05,T_.crash+1.3));OC.rays=E(T_.rise+.8,T_.full)*(1-E(T_.fall,T_.crash));OC.y=t<T_.fall?mix(-.5,DEEP_,(E(T_.rise,T_.full)*.6+.4*((max(0,min(1,(t-T_.rise)/(T_.full-T_.rise))))**1.7))):mix(DEEP_,.15,min(1,((t-T_.fall)/(T_.crash-T_.fall))**2));mood(E(T_.rise+.2,T_.full)*(1-E(T_.crash,T_.crash+1.4))*(1-Math.exp(-dt*60)));
 if(t>T_.rise&&t<T_.fall)bubbles(Math.random()<dt*60?2:1,RS);
 if(t>T_.rise&&N.st<1){N.st=1;jolt(.22);ST.onHit?.(2);W.splash(a.set(P.x,P.y,P.z),1.9);for(let i=0;i<7;i++){atP(a,rnd(-12,12),rnd(-12,12),0);a.y=land(a.x,a.z,N.p.y);W.crown(a,rnd(.6,1.2),rnd(1.5,3.4),{wait:rnd(0,.7)});W.ripple(a.x,a.y,a.z,rnd(3,6),{wait:rnd(0,.7)})}}if(t>T_.rise+.35&&!N.said){N.said=true;ST.onDeed?.('The Drowned World')}if(t>T_.rise&&t<T_.full-.5)jolt(calm?0:.05);
 /* they come off the ground and hang there, turning slowly */for(const e of N.list){if(t<T_.rise+.5){e.fx0=e.x;e.fz0=e.z;e.pull??={};continue}if(N.crash)break;e.i0??=rnd(0,9);const q=e.i0,k=E(T_.rise+.6+.05*(q%5),T_.full+.5),h=e.big?1.9:1.6+((q*7.3)%1)*3.6;e.up=h*k+.22*sin(t*1.5+q)*k;if(t>T_.fall)e.up*=1-.0*t;e.fy0=e.y-e.up+h;e.x=e.fx0+(e.sh?.x||0)+.25*sin(t*.9+q)*k;e.z=e.fz0+(e.sh?.z||0)+.25*cos(t*.8+q)*k;e.rest=0;e.a+=dt*(.5+.2*(q%3))*k;const w=.75*k;e.lx=mix(e.lx,w*sin(t*.9+q),min(1,dt*3));e.lz=mix(e.lz,w*cos(t*.7+q*2),min(1,dt*3))}
 /* herself */if(t<T_.swim){const f=t<1.1?26*ss(0,1.1,t)*.999:min(59.9,26+(t-1.1)*12);P.act.f=f;TRI.drive.f=f;const k=E(T_.rise+.9,T_.swim);P.gr=k<=0;P.act.leg=P.gr?1:0;P.x=N.x;P.z=N.z;P.y=N.y+2.3*k;P.a=N.a}
 else if(t<T_.up){if(N.st<2){N.st=2;course();act('swim',{f:0,leg:0,hl:.12,loop:true});TRI.drive={keys:MOVES.nswim,f:0,up:0,in:.12}}const k=(t-T_.swim)/(T_.up-T_.swim),uu=min(1,k*k*.35+k*.65);N.u=uu;N.curve.getPointAt(uu,a);N.curve.getTangentAt(uu,b);P.gr=false;P.act.leg=0;P.act.f=(P.act.f+dt*48)%SWIMF;P.x=a.x;P.y=a.y-.95;P.z=a.z;P.a=turn(P.a,atan2(b.x,b.z),1-Math.exp(-dt*22));TRI.drive.up=max(-40,min(40,Math.asin(max(-1,min(1,b.y)))*57));
  N.hist.unshift(a.clone().addScaledVector(b,-.5));if(N.hist.length>26)N.hist.pop();if(!calm)for(let i=0;i<4;i++)I.bit(a.x+rnd(-.4,.4),a.y+rnd(-.4,.4),a.z+rnd(-.4,.4),b.x*rnd(-1,6)+rnd(-1,1),rnd(-.5,1.5),b.z*rnd(-1,6)+rnd(-1,1),{k:13,s:rnd(.03,.11),l:1,d:rnd(.4,1),g:-.5,r:1.2,w:0,c:W.FOAM});
  for(const m of N.meet)if(!m.done&&uu>=m.u-.004){m.done=true;const e=m.e;if(m.d<4){if(e.big)e.sh={x:0,z:0};a.set(e.x,e.fy0+(e.big?3:1.1),e.z);e.big||(e.sh={x:b.x*1.1,z:b.z*1.1});e.lx=b.x*.9;e.lz=b.z*.9;hitFoe(e,.2,0,0,0);I.strikeAt(a.x,a.y,a.z,b.x,b.z,1.4,CHIP[e.chips]);/* a cut of light through him */for(const s of[-1,1])I.bit(a.x,a.y,a.z,b.x*9,s*2,b.z*9,{k:3,s:.06,l:26,d:.25,g:0,r:0,c:W.FOAM,dart:1});for(let i=0;i<few(16);i++)I.bit(a.x,a.y,a.z,rnd(-4,4),rnd(-3,4),rnd(-4,4),{k:13,s:rnd(.04,.16),l:1,d:rnd(.5,1.1),g:-.5,r:2,w:0,c:i%3?W.FOAM:W.LIGHT});jolt(.12);still(.035);ST.onHit?.(1.2)}}}
 else if(t<T_.fall){if(N.st<3){N.st=3;act('ncall',{f:12,leg:0,hl:.2,in:.2});N.from=V(P.x,P.y,P.z)}const k=E(T_.up,T_.fall-.25);P.act.leg=0;P.act.f=min(59.9,P.act.f+dt*(P.act.f<26?30:16));TRI.drive.f=P.act.f;P.gr=false;v.set(N.end.x,N.end.y+DEEP_-3.2,N.end.z);P.x=mix(N.from.x,v.x,k);P.y=mix(N.from.y,v.y,k);P.z=mix(N.from.z,v.z,k);P.a=turn(P.a,N.a,1-Math.exp(-dt*6));if(N.hist.length)N.hist.pop();/* the sea gathers round the points of the trident */if(!calm)for(let i=0;i<3;i++){const q=rnd(0,6.28),r=rnd(2,5),h=rnd(-2,2),p=TRI.tip;I.bit(p.x+cos(q)*r,p.y+h,p.z+sin(q)*r,-cos(q)*r*2.6+sin(q)*3,-h*2.6,-sin(q)*r*2.6-cos(q)*3,{k:13,s:rnd(.05,.12),l:2,dart:1,d:.36,g:0,r:0,w:0,c:i%2?W.LIGHT:W.FOAM})}}
 else if(t<T_.crash){if(N.st<4){N.st=4;act('nfall',{f:0,leg:0,hl:.08,in:.08});still(calm?0:.08)}P.gr=false;P.act.f=(P.act.f+dt*24)%20;TRI.drive.f=P.act.f;const k=((t-T_.fall)/(T_.crash-T_.fall))**2;P.x=N.end.x;P.z=N.end.z;P.y=mix(N.end.y+DEEP_-3.2,N.end.y,k);for(const e of N.list)e.up*=1-.25*k}
 else{if(!N.crash){N.crash=true;P.x=N.end.x;P.y=N.end.y;P.z=N.end.z;P.gr=true;act('nbury',{f:0,hl:.02,in:.02});N.hist.length=0;crash()}P.gr=true;P.act.leg=1;P.act.f=min(45.9,P.act.f+dt*(P.act.f<20?14:26));TRI.drive.f=P.act.f;/* it rains */if(!calm&&t<T_.end-.6)for(let i=0;i<4;i++){atP(a,rnd(-12,12),rnd(-12,12),rnd(4,10));W.drop(a.x,a.y,a.z,0,-7,0,rnd(.02,.05),1)}}
 ST.mdir=P.a;if(t>=T_.end)wakeUp()};
const crash=()=>{openPool(N.p,14);jolt(.7);still(calm?0:.1);ST.onHit?.(3);const p=N.p;W.crown(N.end,2.2,9,{wide:.30,n:18,d:1.15});W.crown(N.end,4.5,6,{wide:.5,n:18,wait:.05,d:1.05});W.crown(N.p,9,4.5,{wide:.7,n:18,wait:.12,d:1});for(let i=0;i<7;i++){const q=i/7*PI*2+.3,r=rnd(6,13);a.set(p.x+cos(q)*r,0,p.z+sin(q)*r);a.y=land(a.x,a.z,p.y);if(abs(a.y-p.y)<4){W.crown(a,rnd(1,1.9),rnd(2.6,4.6),{wait:rnd(.02,.22),n:10});W.ripple(a.x,a.y,a.z,rnd(4,8),{wait:rnd(0,.2),d:1})}}W.ripple(p.x,p.y,p.z,11,{d:1});W.ripple(p.x,p.y,p.z,16,{d:1.3,wait:.1});W.splashOut(N.end,90,15,{r:2,up:1.2,s:1.6});W.splashOut(p,60,20,{r:7,up:.7,s:1.5});
 for(const e of N.list){e.pull=null;e.sh=null;e.i0=undefined;const x=e.x-N.end.x,z=e.z-N.end.z,r=hypot(x,z)||1;struck(e,16,x/r,z/r,2.2);if(!e.big)e.vy=-9}N.list=[]};
/* the light under water. It is pushed there anew in every frame, and drifts back by itself */
const BLUE=Object.fromEntries(Object.entries({sun:'#a8ecff',sky:'#3f9fc4',ground:'#12466b',top:'#0d5f8a',low:'#2c9dc0'}).map(([k,q])=>[k,new T.Color(q)])),mood=k=>{if(k<=.001)return;for(const n in BLUE)now[n].lerp(BLUE[n],k*.8);now.sunI=mix(now.sunI,1.6,k*.7);now.ambI=mix(now.ambI,2.3,k*.7);now.near=mix(now.near,4,k);now.far=mix(now.far,62,k)};
/* her wake, drawn with the other water */
const wakes=()=>{const m=N.hist,n=m?.length||0;if(F.on==='drown'&&F.t>T_.up&&F.t<T_.fall+.1){const k=ss(T_.up,T_.fall-.2,F.t),p=TRI.tip;for(const[r,c0]of[[1.5,W.LIGHT],[.8,W.FOAM]])I.faceEye(p,r*k*(1+.12*sin(ST.time*17)),c0,5,.95)}if(F.on!=='drown'||n<5)return;for(let s=0;s<3;s++){for(let j=0;j<n;j++){const k=j/(n-1),g=j*.45+s*2.1,R=(.14+.34*k)*(s?1:.0);v.copy(m[j]).sub(m[min(n-1,j+1)]);if(v.lengthSq()<1e-6)v.set(0,0,1);v.normalize();c.crossVectors(v,b.set(0,1,0)).normalize();(WP[j]??=V(0,0,0)).copy(m[j]).addScaledVector(c,cos(g)*R);WP[j].y+=sin(g)*R}I.strand(WP,n,k=>(s?.08:.17)*(1-k)**.6*min(1,k*8+.2)+.005,s%2?W.FOAM:W.LIGHT,.9,12,s*3-ST.time*2)}};
/* every shot has several places to choose from; the one with the freest view is taken, one shot a frame while nothing else happens */
const SEE=[()=>[at,[[3.5,1.3,.75],[3.5,-1.3,.75],[3.1,2.2,1],[3.1,-2.2,1],[4,0,1.1]],()=>at(c,0,0,1.5)],
 ()=>[at,[[-5.5,3.4,2.7],[-5.5,-3.4,2.7],[-4.6,1.6,3],[-4.6,-1.6,3],[2,7,3],[2,-7,3]],()=>atP(c,0,0,2.5)],
 ()=>[atP,[[2,10,2.2],[2,-10,2.2],[-7,8,2.6],[-7,-8,2.6],[10,3,2.6],[-10,0,3],[7,7,5],[7,-7,5]],()=>atP(c,0,0,4)],
 ()=>[(o,f,r,h)=>o.set(N.end.x+sin(N.a)*f-cos(N.a)*r,N.end.y+DEEP_-3.2+h,N.end.z+cos(N.a)*f+sin(N.a)*r),[[4.6,2.4,-2.2],[4.6,-2.4,-2.2],[5,0,-2.2],[-3,4.4,-2],[-3,-4.4,-2],[3,3,-3.4]],()=>c.set(N.end.x,N.end.y+DEEP_-2.2,N.end.z)],
 ()=>[atP,[[-22,9,13],[-22,-9,13],[-16,16,15],[-16,-16,15],[20,8,14],[20,-8,14],[-12,0,20]],()=>atP(c,0,0,3)]];
const pick=n=>N.pick[n]??=(()=>{const[f,l,look]=SEE[n]();look();const q=c.clone();let best=l[0],m=-9;l.forEach((o,i)=>{f(a,...o);a.y=max(a.y,land(a.x,a.z,N.p.y)+.5);const p=a.clone();let k=clear(p,q)-.008*i;if(n===1||n===2||n===4){v.copy(p).sub(q).setY(0).normalize();const sx=-v.z*3,sz=v.x*3;for(const s of[-1,1])k+=.5*clear(p,b.set(q.x+sx*s,q.y,q.z+sz*s).clone())}if(k>m+.02){m=k;best=o}});return{f,o:best}})();
const CP=V(0,0,0),CL=V(0,0,0),LK=V(0,0,0);
const film=(cm,dt)=>{const t=F.t,E=(p,q)=>ss(p,q,t),back=cm.position.clone(),bq=cm.quaternion.clone();let z=46,roll_=0,tied=true;const S=n=>{const k=pick(n);return k.f(CP,...k.o)};
 if(t<T_.rise+.1){const k=E(0,T_.rise);S(0);at(a,0,0,CP.y-N.y);CP.lerp(a,.16*k);at(CL,0,0,mix(1.25,1.75,k));z=mix(46,42,k)}
 else if(t<T_.full-.1){/* over her shoulder: the water climbs over them, and over the camera */const k=E(T_.rise,T_.full);S(1);CP.y+=.5*k;atP(CL,-3,0,mix(1.2,3.2,k));z=60;roll_=.02*sin(t*2.4);}
 else if(t<5.9){const k=E(T_.full,5.9);S(2);CL.set(mix(N.p.x,P.x,.9*E(T_.swim-.2,T_.swim+.3)),0,mix(N.p.z,P.z,.9*E(T_.swim-.2,T_.swim+.3)));CL.y=mix(N.p.y+4.2,P.y+1,.85*E(T_.swim,T_.swim+.4));z=58-8*k;roll_=.05*sin(t*1.1);LK.lerp(CL,1-Math.exp(-dt*9));if(!N.lk)LK.copy(CL);N.lk=true;CL.copy(LK);tied=false}
 else if(t<T_.up){/* right behind her */const k=max(0,N.u-6.2/N.len);N.curve.getPointAt(k,CP);N.curve.getPointAt(min(1,N.u+1/N.len),CL);CP.y+=1.5;CP.y=max(CP.y,land(CP.x,CP.z,CP.y)+.6);/* not through those who float there */for(const e of N.list){const x=CP.x-e.x,z=CP.z-e.z,l=hypot(x,z)||1,r=e.r+(e.big?2.2:1.3);if(l<r&&CP.y>e.y-1&&CP.y<e.y+e.h+1){const k=r-l;CP.x+=x/l*k;CP.z+=z/l*k}}z=68;roll_=.16*sin(t*3)}
 else if(t<T_.fall+.05){const k=E(T_.up,T_.fall);S(3);CL.set(P.x,P.y+mix(.9,1.5,k),P.z);z=mix(56,48,k)}
 else if(t<10.55){S(4);const k=E(T_.fall,10.5);atP(a,0,0,4);CP.lerp(a,.14*k);atP(CL,0,0,mix(6,1.5,E(T_.fall,T_.crash)));z=58}
 else{const k=E(10.55,T_.end);a.set(N.end.x,N.end.y+1.2,N.end.z);let w=N.pf;if(!w){let m=-1;for(const g of[.45,-.45,.9,-.9,1.5,-1.5,0,PI]){v.set(N.end.x+sin(N.a+g)*4,N.end.y+1,N.end.z+cos(N.a+g)*4);const q=clear(b.copy(v),a);if(q>m+.02){m=q;w=N.pf=g}}}CP.set(N.end.x+sin(N.a+w)*mix(3.8,4.6,k),N.end.y+mix(.8,1.2,k),N.end.z+cos(N.a+w)*mix(3.8,4.6,k));CL.set(N.end.x,N.end.y+mix(.8,1.2,k),N.end.z);z=44}
 /* not through the ground and not through walls */if(tied){const f=CL;v.copy(CP).sub(f);const D=v.length();v.divideScalar(D);const q=castFar(f.x,f.y,f.z,v.x,v.y,v.z,D+.3);if(q<D+.3)CP.copy(f).addScaledVector(v,max(.9,q-.3))}CP.y=max(CP.y,H(CP.x,CP.z)+.3);
 cm.position.copy(CP);cm.up.set(0,1,0);cm.lookAt(CL);if(roll_&&!calm)cm.rotateZ(roll_);let e=E(T_.end-.7,T_.end);if(e>0){N.way??=clear(back,CP.clone())>.97;if(!N.way)e=0}if(e>0){cm.position.lerp(back,e);cm.quaternion.slerp(bq,e);z=mix(z,N.fov,e)}if(abs(cm.fov-z)>.01){cm.fov=z;cm.updateProjectionMatrix()}
 if(shake>.002&&!calm){cm.position.x+=(Math.random()-.5)*shake*.8;cm.position.y+=(Math.random()-.5)*shake*.8}cm.updateMatrixWorld()};
const wakeUp=()=>{F.on=null;F.held=false;P.act=null;TRI.drive=null;P.gr=true;ST.cine=null;N.lk=false;N.pf=undefined;OC.k=0;for(const e of N.list){e.pull=null;e.sh=null;e.i0=undefined}N.list=[];if(N.hist)N.hist.length=0;if(N.fov&&cam.fov!==N.fov){cam.fov=N.fov;cam.updateProjectionMatrix()}ST.onFilm?.(false);if(N.fpv)setView(true);size()};
const skip=()=>{if(F.t<1)return;if(!N.crash){P.x=N.end.x;P.y=N.end.y;P.z=N.end.z;for(const e of N.list)e.up=min(e.up,1);crash()}wakeUp()};

/* =============== WHAT THE REST OF THE GAME CALLS =============== */
const FN=[null,whirl,prison,jaws,drown];
/* button i goes down. false when that is not possible now */
export const press=i=>{if(i===0){F.down=true;if(F.on){want=F.on==='tide'||F.on==='whirl'||F.on==='bury'||F.on==='prison'||F.on==='jaws';return true}if(TH.on)return true}else if(F.on==='drown'){if(i===4)skip();return false}
 if(!able()||ST.open)return false;if(i&&(i===4?F.power<1:cd[i]>0)){ST.onNotYet?.(i);return false}if(P.gl)return false;
 const was=F.on;if(was)halt();home();L.cancel();L.quit();P.flip=0;P.charge=0;want=false;if(!i){tide(0);return true}if(FN[i]()===false){if(was&&!P.turn&&!P.roll&&!P.sit&&!P.climb){P.act=null;TRI.drive=null}ST.onNotYet?.(i);return false}if(i<4)cd[i]=DEEDS[i].cool;return true};
export const release=i=>{if(i===0)F.down=false};
/* an attack broken off before its water came takes its marks with it; what is there already goes on by itself */
const halt=()=>{if(F.on==='prison')done===1?pop():done||let_go();F.on=null;F.held=false;F.go=false;F.wait=0;for(const t of I.TRAIL)t.on=0};
export const stop=()=>{if(!F.on)return;if(F.on==='drown'){wakeUp();return}if(P.act&&!P.turn&&!P.roll&&!P.sit&&!P.climb)P.act=null;TRI.drive=null;halt();want=false};
export const reset=()=>{stop();home();release_(WH.list);release_(JW.list);let_go();WH.on=JW.on=false;SHOTS.length=0;TH.trail=null;want=F.down=false;clearBig();shake=0};
/* a jump breaks off the end of an attack, but not its beginning. true: the jump is swallowed */
export const hop=()=>{if(!F.on)return false;if(F.on==='drown'){skip();return true}if(!done&&F.on!=='thrown'||F.on==='fall')return true;if(F.on==='prison'&&done<2)return true;stop();return false};
export const steer=(dt,mx,mz,m)=>{last={m};if(P.gr)F.air=0;if(!F.on||F.held)return false;if(P.roll||P.turn||!P.act||P.swim&&P.gr){if(P.swim&&P.act&&!P.turn&&!P.roll)P.act=null;TRI.drive=null;halt();return false}
 ({tide:tiding,gather:gathering,thrown,whirl:whirling,fall:falling,bury:burying,prison:jailing,jaws:ripping})[F.on]?.(dt,m);return true};
export const hold=dt=>{if(!F.held)return false;if(F.on==='drown')drowning(dt);return true};
export const zoom=()=>F.on==='gather'?.9:F.on==='fall'?1.5:F.on==='jaws'||F.on==='prison'?1.18:F.on==='whirl'?1.12:1;
export const after=dt=>{for(let i=1;i<4;i++)if(cd[i]>0&&(cd[i]=max(0,cd[i]-dt))===0)ST.onReady?.(i);if(ST.mode==='play'&&!ST.open)charge(dt/55);flight(dt)};
/* called once the trident is where it is */
export const water=dt=>{if(!TH.on)I.draw(0,TRI.fork,TRI.tip);pool(dt);cage(dt);beast(dt);moveBig(dt)};
export const draw=dt=>{fly(dt);tails();wakes()};
export const view=c=>{if(shake>.002){if(!calm&&!ST.cine&&!ST.FPV){c.position.x+=(Math.random()-.5)*shake*.7;c.position.y+=(Math.random()-.5)*shake*.7}shake*=.86}};
/* the strokes behind her blades are water, not ink */
export const wet=on=>{const t=I.TRAIL[0];t.c=on?W.SEA:I.INK;t.k=on?12:0};
/* she takes aim for a leap: the trident has to be in her hand */
L.L.busy=()=>{if(F.on&&F.on!=='thrown')return true;if(F.on)stop();home();return false};
export const parts=bigParts;
