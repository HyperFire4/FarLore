/* How the Flame Prince fights: the Flame Bow (bow.js), Rain of Hell, Ring of Kings, Phoenix Leap, and the great one, The First King.
   The first two are special shots: the bow draws by itself, and what the arrow does afterwards goes on here while he is free to do something else.
   In the leap and in the great attack he is held: this file moves him (hold). F.on names which of the two it is, F.t how long. Metres in the world */
import * as T from 'three';
import {ST,P,intent as wish} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V,calm,now} from '../world/palette.js';
import {R,S,cam} from '../world/ink.js';
import {A} from '../world/region.js';
import {H,WATER} from '../world/land.js';
import {HS,BP,BQ,bi} from '../world/hero.js';
import {MP,MQ,twist} from '../world/animation.js';
import {cast as ray,push,crosses,lookRound,castFar} from '../world/collide.js';
import {floorY,setView,size} from '../world/walk.js';
import {FOES,hitFoe} from '../world/yard.js';
import * as X from './bow.js';
import * as FI from './flame.js';
import * as C4 from './charge.js';
import * as G from './king.js';

export const DEEDS=[{id:'bow',name:'Bow',long:'Flame Bow',cool:0},{id:'rain',name:'Rain',long:'Rain of Hell',cool:12},{id:'ring',name:'Ring',long:'Ring of Kings',cool:12},{id:'leap',name:'Leap',long:'Phoenix Leap',cool:10},{id:'king',name:'King',long:'The First King',cool:0}];
const cd=[0,0,0,0],B=X.BOW,K=G.K;export const F={on:null,t:0,held:false,power:1};
const able=()=>X.able()&&!P.act&&!P.roll&&!P.turn&&!P.leap;
export const state=()=>({cool:cd.slice(1),power:F.power,on:F.on||(B.down?'bow':null),able:X.able()});
export {viewLater} from './bow.js';
const charge=n=>{if(F.on!=='king')F.power=min(1,F.power+n)};
const rnd=(a,b)=>a+(b-a)*Math.random(),some=(n,dt)=>calm?0:Math.floor(n*dt+Math.random()),turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k,a=V(0,0,0),b=V(0,0,0),c=V(0,0,0),up=V(0,1,0),EX=V(1,0,0),EZ=V(0,0,1);
let shake=0;const jolt=k=>{shake=max(shake,k*(1-ss(25,90,hypot(P.x-cam.position.x,P.z-cam.position.z))))};
const foes=()=>A.id==='town'?FOES:[];
/* everybody within r of a place is thrown outwards */
const blow=(p,r,dmg,f,o={})=>{let n=0;for(const e of foes()){const x=e.x-p.x,z=e.z-p.z,d=hypot(x,z);if(e.down||d-e.r>r||abs(e.y-p.y)>7)continue;const l=d||1;if(hitFoe(e,dmg,o.dir?o.dir.x:x/l,o.dir?o.dir.z:z/l,f)){charge(.035*dmg);n++;FI.burst(a.set(e.x,e.y+e.mid,e.z),6,2.4,up,2)}}if(n)ST.onHit?.(o.hit??f);return n};
/* light that lies on the ground */
const glow=(p,r,al,y=.05,kind=0,col=FI.WARM)=>{c.set(p.x,p.y+y,p.z);FI.flat(c,EX.set(r,0,0),EZ.set(0,0,r),col,kind,al)};
const ground=(x,z,y)=>{const g=floorY(x,z,y+2.4,1);return g>y-9?max(g,WATER(x,z)):y};
/* a ring of fire that runs outwards along the ground */
const wave=(p,n,v,s,d=.6)=>{if(calm)n=n/2|0;for(let i=0;i<n;i++){const q=i/n*6.283+rnd(-.1,.1);FI.spark(p.x+cos(q)*.6,p.y+.25,p.z+sin(q)*.6,cos(q)*v,rnd(.1,.9),sin(q)*v,{k:3,s:s*rnd(.8,1.3),d:d*rnd(.8,1.2),g:-1,r:2.6})}};

/* =============== RAIN OF HELL =============== one arrow into the clouds, a breath of silence, then the sky opens */
const RR=6.5,RAIN={t:99,p:V(0,0,0),n:0,big:false,dx:0,dz:0,g:[]},NR=calm?90:440,FALL=44,ND=300,DROPS=Array.from({length:ND},()=>({t:9,x:0,y:0,z:0,g:0,q:0})),UPS={t:9,p:V(0,0,0),d:V(0,1,0)},BIGA={t:99};
let nd=0,rain,crownM;const SLANT=V(0,-1,0),SKY=19,OPEN=1.15,LAST=3.15,LAND=3.55;
const mark=V(0,0,0);
const callRain=()=>{X.place(mark);const p=mark.clone(),l=hypot(p.x-P.x,p.z-P.z)||1,dx=(p.x-P.x)/l,dz=(p.z-P.z)/l;
 X.spell({aim:v=>v.set(P.x+dx*5,P.y+22,P.z+dz*5),fire:q=>{UPS.t=0;UPS.p.copy(q);UPS.d.set(dx*.12,1,dz*.12).normalize();Object.assign(RAIN,{t:0,n:0,big:false,dx,dz});RAIN.p.copy(p);SLANT.set(dx*.22,-1,dz*.22).normalize();
  /* small flames that stay on the ground afterwards */RAIN.g=Array.from({length:calm?12:30},(_,i)=>{const w=i*2.4,r=RR*Math.sqrt((i+.5)/30)*.96,x=p.x+cos(w)*r,z=p.z+sin(w)*r;return{x,z,y:ground(x,z,p.y),h:rnd(.5,1.2)}})}});return true};
const drop=()=>{const o=DROPS[nd++%DROPS.length],l=foes().filter(e=>!e.down&&hypot(e.x-RAIN.p.x,e.z-RAIN.p.z)<RR+.5);let x,z;if(l.length&&Math.random()<.3){const e=l[Math.random()*l.length|0];x=e.x+rnd(-.6,.6);z=e.z+rnd(-.6,.6)}else{const w=rnd(0,6.283),r=RR*Math.sqrt(Math.random());x=RAIN.p.x+cos(w)*r;z=RAIN.p.z+sin(w)*r}
 Object.assign(o,{t:-SKY/FALL,x,z,g:ground(x,z,RAIN.p.y),q:Math.random()*6})};
const m1=new T.Matrix4(),q1=new T.Quaternion(),zz=V(0,0,1),sc=V(1,1,1);
const raining=dt=>{let n=0;
 if(UPS.t<1){UPS.t+=dt;a.copy(UPS.p).addScaledVector(UPS.d,UPS.t*95);b.copy(a).addScaledVector(UPS.d,-min(9,UPS.t*95));if(UPS.t<.5){FI.ribbon(a,b,.16,.02,0,.8,1,.7,1);FI.spot(a,.9,FI.HOT,0,.8);for(let i=some(120,dt);i--;)FI.spark(a.x,a.y-rnd(0,3),a.z,rnd(-.6,.6),rnd(-2,1),rnd(-.6,.6),{d:rnd(.4,.9)})}}
 const t=RAIN.t;if(t<8){RAIN.t+=dt;const p=RAIN.p,o=ss(OPEN-.75,OPEN+.1,t)*(1-ss(LAST+.1,LAST+.7,t)),k=ss(.1,.6,t)*(1-ss(LAND,LAND+.4,t));
  /* the burning circle that tells where */
  if(k>.02){const N=44;for(let i=0;i<N;i++){const w=i/N*6.283+ST.time*.5,r=RR*(1.25-.25*k);a.set(p.x+cos(w)*r,0,p.z+sin(w)*r);a.y=ground2(a.x,a.z,p.y)+.12;FI.tuft(a,.16*k,(.34+.14*sin(i*2.4+ST.time*8))*k,1,i)}glow(p,RR*1.05,.42*k);glow(p,RR*(1-.8*((t*1.4)%1)),.8*k,.09,4,FI.HOT)}
  /* the hole in the sky */
  if(o>.02){a.copy(p).addScaledVector(SLANT,-SKY);for(let r=0;r<3;r++){const s=RR*[1.5,1.05,.6][r]*o;c.copy(a);c.y+=r*.8;EX.set(cos(ST.time*(r+1)*.7)*s,0,sin(ST.time*(r+1)*.7)*s);EZ.set(-EX.z,0,EX.x);FI.flat(c,EX,EZ,FI.HOT,4,min(1,o),r)}FI.spot(a,RR*2.4*o,FI.WARM,0,.5*o);const N=26;for(let i=0;i<N;i++){const w=i/N*6.283-ST.time*1.3,r=RR*1.25*o;c.set(a.x+cos(w)*r,a.y,a.z+sin(w)*r);b.set(-sin(w)*.5+cos(w)*.5,-.55,cos(w)*.5+sin(w)*.5).normalize();FI.tuft(c,1.0*o,2.4*o,1,i,b)}}
  if(t>OPEN-.4&&t<LAST){const due=min(NR,ss2((t-OPEN+.4)/(LAST-OPEN+.4))*NR|0);while(RAIN.n<due){RAIN.n++;drop()}if(!calm&&t>OPEN)jolt(.035)}
  /* and at last a single one as large as a tree */
  if(t>LAND-.42&&t<LAND){const u=(t-LAND+.42)/.42;BIGA.t=0;BIGA.h=(1-u)*SKY}else if(t>=LAND){if(!RAIN.big){RAIN.big=true;BIGA.h=0;blow(p,RR,4.5,2.1);jolt(.34);ST.still=calm?0:.05;FI.spark(p.x,p.y+1,p.z,0,0,0,{k:0,s:11,d:.45,c:FI.HOT,g:0,wob:0});wave(p,46,15,.62,.7);FI.burst(a.copy(p).setY(p.y+.6),calm?20:80,9,up,8,{g:7,s:.045,d:1.2});for(let i=0;i<20;i++){const w=rnd(0,6.283);FI.spark(p.x+cos(w)*rnd(0,1.4),p.y+rnd(0,1),p.z+sin(w)*rnd(0,1.4),cos(w)*rnd(0,3),rnd(5,15),sin(w)*rnd(0,3),{k:3,s:rnd(.6,1.2),d:rnd(.5,1),g:-1,r:2.4})}}BIGA.t=t-LAND}
  /* the ground burns on */
  const g=ss(OPEN+.4,LAST,t)*(1-ss(5.6,7.6,t));if(g>.02){RAIN.g.forEach((f,i)=>{const h=f.h*g*(.8+.25*sin(ST.time*(6+i%4)+i));a.set(f.x,f.y+h*.40,f.z);FI.tuft(a,.36*h,.62*h,1,i)});glow(p,RR*1.1,.5*g);if(Math.random()<dt*18*g){const f=RAIN.g[Math.random()*RAIN.g.length|0];FI.spark(f.x,f.y+.4,f.z,0,1.5,0,{d:1})}if(t>LAST&&(RAIN.tick=(RAIN.tick||0)+dt)>.5){RAIN.tick=0;for(const e of foes())if(!e.down&&hypot(e.x-p.x,e.z-p.z)<RR){hitFoe(e,.25,rnd(-1,1),rnd(-1,1),.08);charge(.004)}}}}
 for(const o of DROPS){if(o.t>1.25)continue;const was=o.t;o.t+=dt;const h=max(0,-o.t*FALL),s=HS*2.5;a.set(o.x,o.g,o.z).addScaledVector(SLANT,-h);
  if(was<0&&o.t>=0){const wet=WATER(o.x,o.z)>=o.g-.02;FI.spark(o.x,o.g+.2,o.z,0,0,0,{k:0,s:1.3,d:.16,c:FI.HOT,g:0,wob:0});if(!calm&&nd%2)for(let i=0;i<2;i++)FI.spark(o.x,o.g+.1,o.z,rnd(-2.4,2.4),rnd(1.5,4),rnd(-2.4,2.4),wet?{k:5,s:.3,d:.8,c:FI.STEAM,g:-1}:{g:6,d:.5,s:.024});for(const e of foes())if(!e.down&&hypot(e.x-o.x,e.z-o.z)<e.r+.55){hitFoe(e,.32,SLANT.x*2+rnd(-.6,.6),SLANT.z*2+rnd(-.6,.6),.24);charge(.008);if(nd%4===0)ST.onHit?.(.4)}if(wet)o.t=9}
  if(o.t<0){b.copy(a).addScaledVector(SLANT,-min(7.5,SKY-h));FI.ribbon(a,b,.24,.03,0,.8,1,.7,o.q)}else if(o.t<1.25){const e=1-ss(.7,1.2,o.t);c.set(o.x,o.g+.4*e,o.z);FI.tuft(c,.20*e,.42*e,1,o.q)}
  if(o.t<1.2&&n<ND){const e=o.t<0?1:1-ss(.7,1.2,o.t);b.copy(a).addScaledVector(SLANT,-80*s*.85);rain.setMatrixAt(n++,m1.compose(b,q1.setFromUnitVectors(zz,SLANT),sc.set(s*e+1e-4,s*e+1e-4,s*max(.05,e))))}}
 if(BIGA.t<2){const e=1-ss(1,1.8,BIGA.t),s=HS*14;a.copy(RAIN.p).addScaledVector(SLANT,-BIGA.h);b.copy(a).addScaledVector(SLANT,-80*s*.86);rain.setMatrixAt(n++,m1.compose(b,q1.setFromUnitVectors(zz,SLANT),sc.set(s*e+1e-4,s*e+1e-4,s*max(.05,e))));if(BIGA.t<=0){c.copy(b).addScaledVector(SLANT,-16);FI.ribbon(b,c,1.5,.1,0,.8,1,.7,3);FI.spot(a,6,FI.HOT,0,.7)}else for(let i=0;i<9;i++){const w=i*.7+ST.time;c.set(RAIN.p.x+cos(w)*1.1,RAIN.p.y+1.1*e,RAIN.p.z+sin(w)*1.1);FI.tuft(c,.8*e,1.8*e,1,i)}}
 rain.count=n;rain.visible=n>0;if(n)rain.instanceMatrix.needsUpdate=true};
const ss2=x=>max(0,min(1,x));
/* the plain ground is enough for what is laid out anew in every frame */
const ground2=(x,z,y)=>{const h=H(x,z);return abs(h-y)<2.5?h:y};

/* =============== RING OF KINGS =============== the points of a giant crown break out of the ground, and between them stands a wall of fire */
const RI={t:99,p:V(0,0,0),l:[],pts:[],tick:0,fly:null},R0=5.2,NP=12,HOLD=5.2;
const callRing=()=>{X.place(mark);const p=mark.clone();X.spell({aim:v=>v.copy(p).setY(p.y+.3),fire:q=>{RI.fly={t:0,d:max(.08,q.distanceTo(p)/70),a:q.clone(),b:p};RI.t=99}});return true};
const ringing=dt=>{const f=RI.fly;if(f){f.t+=dt;const k=min(1,f.t/f.d);a.lerpVectors(f.a,f.b,k);b.lerpVectors(f.a,f.b,max(0,k-.35));FI.ribbon(a,b,.20,.03,0,.8,1,.7,2);FI.spot(a,1.2,FI.HOT,0,.8);if(k>=1){RI.fly=null;RI.t=0;RI.p.copy(f.b);RI.tick=0;const p=RI.p;RI.pts=Array.from({length:NP},(_,i)=>{const w=i/NP*PI*2,x=p.x+sin(w)*R0,z=p.z+cos(w)*R0;return{x,z,w,y:ground(x,z,p.y),s:i%2?.95:1.4}});RI.l=foes().filter(e=>!e.down&&hypot(e.x-p.x,e.z-p.z)<R0+1.4);
   for(const e of RI.l)if(hitFoe(e,.8,rnd(-.5,.5),rnd(-.5,.5),.5))charge(.03);if(RI.l.length)ST.onHit?.(1.2);jolt(.2);FI.spark(p.x,p.y+.5,p.z,0,0,0,{k:0,s:6,d:.35,c:FI.HOT,g:0,wob:0});wave(p,34,13,.34,.45)}}
 if(RI.t>HOLD+.7){crownM.visible=false;return}const was=RI.t,t=RI.t+=dt,p=RI.p,rise=ss2(1-(1-min(1,t/.38))**3)*(1+.12*sin(min(1,t/.6)*PI)),k=rise*(1-ss(HOLD,HOLD+.6,t));
 RI.pts.forEach((o,i)=>{if(was<.12&&t>=.12){FI.burst(a.set(o.x,o.y+.2,o.z),calm?2:7,2.6,up,5,{g:6})}q1.setFromAxisAngle(up,o.w);crownM.setMatrixAt(i,m1.compose(a.set(o.x,o.y-3.3*o.s*(1-k),o.z),q1,sc.setScalar(o.s)));/* a flame on every point */if(k>.5){a.set(o.x+sin(o.w)*.25*o.s,o.y+(3.15*o.s)-3.3*o.s*(1-k),o.z+cos(o.w)*.25*o.s);FI.tuft(a,.30*k,.72*k*(1+.12*sin(ST.time*9+i*2)),1,i)}});crownM.visible=k>.01;crownM.instanceMatrix.needsUpdate=true;
 const N=54;for(let i=0;i<N;i++){const w=(i+.5)/N*PI*2+.02*sin(ST.time*3+i),j=(w/(PI*2)*NP|0)%NP,o=RI.pts[j],h=k*(i%3===0?1.5:1.0)*(.85+.22*sin(ST.time*(6+i%5)+i*1.7));if(h<.05)continue;a.set(p.x+sin(w)*(R0+(i%2?.18:-.18)),o.y+h*.72,p.z+cos(w)*(R0+(i%2?.18:-.18)));FI.tuft(a,.46*k,h,1,i)}
 glow(p,R0*1.35,.55*k);glow(p,R0*(.95-.7*((t*.8)%1)),.7*k,.09,4,FI.HOT);for(let i=some(34*k,dt);i--;){const w=rnd(0,6.283);FI.spark(p.x+sin(w)*R0,p.y+rnd(.3,2),p.z+cos(w)*R0,-sin(w)*1.4,rnd(1,3.6),-cos(w)*1.4,{d:rnd(.7,1.4),s:.022,c:Math.random()<.4?FI.HOT:FI.WARM})}
 if(t>HOLD)return;
 /* nobody gets out, and they go on burning */for(const e of RI.l){if(e.down)continue;const x=e.x-p.x,z=e.z-p.z,d=hypot(x,z),far=max(.3,R0-e.r-.55);e.rest=0;if(d>far){const s=min(d-far,dt*9);e.x-=x/d*s;e.z-=z/d*s;e.sx*=.5;e.sz*=.5}a.set(e.x,e.y+(e.big?2.2:.95),e.z);FI.tuft(a,(e.big?1.1:.36)*k,(e.big?2.3:.95)*k,.9,e.i)}
 if((RI.tick+=dt)>.5){RI.tick=0;for(const e of RI.l)if(!e.down){hitFoe(e,.45,rnd(-1,1),rnd(-1,1),.14);charge(.012)}}};

/* =============== PHOENIX LEAP =============== backwards into the air, and there he hangs on his wings while every shot is a great one */
const UP=.62,HANG=3.9;let L={};
const callLeap=()=>{const g=P.gr;/* away from where the dot is, whatever way he stands */P.a=ST.yaw+PI;L={y:P.y,a:P.a,k:0,g,top:7.2};const f=ray(P.x,P.y+1.6,P.z,0,1,0,9);if(f<Infinity)L.top=max(0,f-1.2);if(!g)L.top=min(L.top,3.5);F.on='leap';F.t=0;F.held=true;B.gift=true;B.call=true;B.want=false;P.v=0;P.dive=false;P.charge=0;X.look2();
 a.set(P.x,P.y+.8,P.z);const y=H(P.x,P.z);if(g||P.y-y<4){mark.set(P.x,g?P.y:y,P.z);C4.strike(a,b.set(0,0,0),1);wave(mark,40,13,.42,.6);blow(mark,4.2,3,1.9);jolt(.22)}FI.burst(a,calm?14:54,8,up,3,{g:4,s:.03,d:.9});FI.spark(a.x,a.y,a.z,0,0,0,{k:0,s:5.4,d:.3,c:FI.HOT,g:0,wob:0});return true};
/* a safe step: only as far as nothing is in the way */
const slide=(dx,dz)=>{const n=max(1,Math.ceil(hypot(dx,dz)/.2));for(let i=0;i<n;i++){const x=P.x,z=P.z;P.x+=dx/n;P.z+=dz/n;if(push(P)>.1||crosses(x,P.y,z,P.x,P.y,P.z)||floorY(P.x,P.z,P.y,.6)-P.y>.3){P.x=x;P.z=z;return false}}return true};
const leaping=dt=>{const t=F.t+=dt,k=1-(1-min(1,t/UP))**2.4,d=k-L.k,i=last;L.k=k;P.gr=false;P.swim=false;P.gl=t>.10;P.vy=t<UP?6:0;P.v=0;P.y+=L.top*d;if(d>0)slide(-sin(L.a)*6.5*d,-cos(L.a)*6.5*d);
 /* he hangs and sways, and the stick still moves him a little */if(t>UP){P.y+=(calm?0:cos((t-UP)*2.6)*.24)*dt;L.vx=mix(L.vx||0,i.mx*5.2*min(1,i.m),1-Math.exp(-dt*5));L.vz=mix(L.vz||0,i.mz*5.2*min(1,i.m),1-Math.exp(-dt*5));if(hypot(L.vx,L.vz)>.05&&!slide(L.vx*dt,L.vz*dt))L.vx=L.vz=0}
 A.bound?.(P);P.a=turn(P.a,ST.yaw+PI,1-Math.exp(-dt*(t<.3?4:13)));ST.mdir=P.a;for(let j=some(70,dt);j--;)FI.spark(P.x+rnd(-1,1),P.y+rnd(-.2,.6),P.z+rnd(-1,1),rnd(-.5,.5),rnd(-3,-1),rnd(-.5,.5),{d:rnd(.5,1),s:.02});
 if(t>UP+HANG&&B.on!=='bdraw'||t>UP+HANG+.6)land(false)};
/* on: he flies on instead of coming down */
const land=on=>{F.on=null;F.held=false;B.gift=false;P.gl=!!on;P.gr=false;P.vy=on?0:-1;P.v=on?10:0;if(!on)P.airT=.05};

/* =============== THE FIRST KING ===============
   seconds: 0 silence, his face hardens, 1.15 his eyes burn, 1.75 a giant hand strikes the ground, 2.5 the king grows out of the fire,
   4.15 he is whole: a wave of fire, a burning sun behind his head, and the sky opens. 5.2 both hold out the bow and draw, 9.65 the shot,
   10.75 it strikes, 12.7 the king bows his head and burns away, 15.4 all is as before.
   N.p: the ground at the target, N.q: the very spot under the dot, N.d: how far away, N.b, N.dir: where the great arrow is and which way it flies */
const T_={rage:1.0,hand:1.75,rise:2.45,full:4.15,bow:5.2,side:5.55,both:7.0,over:8.0,last:9.2,shot:9.65,hit:10.75,near:12.3,bow2:12.7,out:13.3,end:15.4},N={p:V(0,0,0),q:V(0,0,0),b:V(0,0,0),dir:V(0,0,1),d:30,x:0,y:0,z:0,a:0,fpv:false,s:1};
const king=()=>{X.place(N.p,N.q);X.stop(true);const p=N.p,w=atan2(p.x-P.x,p.z-P.z);if(N.q.y-p.y>26)p.copy(N.q);N.d=max(6,hypot(p.x-P.x,p.z-P.z));K.aim=N.q;
 F.on='king';F.t=0;F.held=true;F.power=0;Object.assign(N,{x:P.x,y:P.y,z:P.z,a:w,fpv:ST.FPV||X.wasEyes(),hand:false,said:false,call:false,shot:false,hit:false,ink:0,fall:0});X.noEyes();if(ST.FPV)setView(false);P.gl=false;P.v=0;P.a=w;
 lookRound(P.x,P.y+4,P.z,75);
 /* the side with the clearer view */const see=s=>{let q=0;for(const[f,r,h]of[[7,3.5,1.5],[24,9,3],[14,34,9],[9,17,3],[-4,3,2.6]]){spot(b,f,r*s,h);a.set(N.x,N.y+1.6,N.z);const D=b.distanceTo(a);b.sub(a).divideScalar(D);q+=min(1,castFar(a.x,a.y,a.z,b.x,b.y,b.z,D)/D)}return q};N.s=see(1)>=see(-1)?1:-1;
 /* he stands behind the prince, a little to the side if a house or a scaffold would hide him there *//* and further back when the target is near, or he would have to fold up to aim at it */const back=-max(13,min(24,31-N.d));let best=-9;for(const r of[0,5,-5,10,-10]){let q=-.035*abs(r);for(const[f,x,h]of[[27,8,2.4],[15,35,8],[5,-2,.4],[11,-18,2.5]])for(const y of[9,19,27]){spot(b,f,x*N.s,h);spot(a,back,r,y);const D=b.distanceTo(a);b.sub(a).divideScalar(D);q+=min(1,castFar(a.x,a.y,a.z,b.x,b.y,b.z,D)/D)/12}if(q>best){best=q;N.o=r;spot(K.at,back,r,0)}}K.at.y=min(N.y,max(H(K.at.x,K.at.z),N.y-6));K.a=atan2(N.q.x-K.at.x,N.q.z-K.at.z);N.full=false;SHOTS[3]={a:[N.d*.5,N.d*.42+36,18],b:[N.d*.4,N.d*.45+42,18],swing:WIDE,on:1};SHOTS.forEach((o,i)=>{o.f=i===3?(N.d+back)/2:back;o.pick=null});N.frame=0;N.hand=N.near=null;G.begin();K.hot=0;ST.onFilm?.(true);ST.onNight?.(true);ST.cine=film;return true};
/* a place seen from him: f ahead, r to his right, h above his feet */
const spot=(o,f,r,h)=>{const s=sin(N.a),c=cos(N.a);return o.set(N.x+s*f-c*r,N.y+h,N.z+c*f+s*r)};
const flash=V(0,0,0),GA=V(0,0,0),fromG=V(0,0,0),SLAM=V(0,0,0),mb=new T.Matrix4(),e1=V(0,0,0),e2=V(0,0,0),e3=V(0,0,0);
const enthroned=dt=>{F.t+=dt;/* the cameras are chosen one by one, in the silence at the beginning */if(N.frame<4&&F.t>.1)frame(SHOTS[N.frame++]);P.x=N.x;P.y=N.y;P.z=N.z;P.a=N.a;P.v=P.vy=0;P.gr=true;P.swim=false;P.gl=false};
/* everything one sees of it. Fire is drawn anew in every frame, so this comes after the poses, when the last frame's fire is wiped away */
const reigning=dt=>{const t=F.t;
 F.face?.(t>T_.rage&&t<T_.end-1);
 /* his hand: it comes down out of the smoke, strikes, and lies there until the fire takes it */
 if(t>T_.hand-.28&&t<T_.rise+.25){K.on=true;K.only=true;const u=ss2((t-T_.hand+.28)/.28),h=(1-u*u)*13,S=HS*G.TALL,wr=BP[bi('RightHand')];spot(SLAM,-6.5,3.6*N.s,0);SLAM.y=max(H(SLAM.x,SLAM.z),K.at.y)+.5;/* the arm (minus x) points forwards and down */const g=.9;e1.set(sin(N.a)*cos(g),-sin(g),cos(N.a)*cos(g)).negate();e3.crossVectors(e1,up).normalize();e2.crossVectors(e3,e1).normalize();mb.makeBasis(e1,e2,e3);G.HAND.flat=g;mb.scale(sc.setScalar(S));a.copy(wr).applyMatrix4(mb);mb.setPosition(SLAM.x-a.x-sin(N.a)*h*.7,SLAM.y-a.y+h,SLAM.z-a.z-cos(N.a)*h*.7);G.HAND.m.copy(mb);K.burn=ss(T_.rise-.1,T_.rise+.25,t);
  if(!N.hand&&u>=1){N.hand=true;shake=.5;ST.still=calm?0:.07;ST.onHit?.(2);a.copy(SLAM);FI.spark(a.x,a.y+1,a.z,0,0,0,{k:0,s:9,d:.4,c:FI.HOT,g:0,wob:0});wave(a,44,14,.6,.8);FI.burst(a,calm?14:60,8,up,6,{g:8,s:.05,d:1})}}
 else if(t>=T_.rise+.25&&K.only){K.only=false;K.burn=0}
 if(t>T_.rise){K.k=K.only?0:mix(.02,1.25,ss(T_.rise+.2,T_.full,t)**.85);if(t<T_.full&&!calm){shake=max(shake,.07);const y=K.k*1.0*215*HS*G.TALL;for(let i=some(190,dt);i--;){const q=rnd(0,6.283),r=rnd(3,8);FI.spark(K.at.x+cos(q)*r,K.at.y+y*rnd(.6,1.05),K.at.z+sin(q)*r,-sin(q)*4,rnd(3,9),cos(q)*4,{d:rnd(.6,1.3),s:rnd(.05,.12),c:Math.random()<.4?FI.HOT:FI.WARM})}}}
 if(t>T_.rise+.7&&!N.said){N.said=true;ST.onDeed?.('The First King');ST.onHit?.(2)}
 /* he is whole: the ground shakes, and a sun of fire burns behind his head */
 if(t>T_.full&&!N.full){N.full=true;jolt(.55);shake=max(shake,.5);ST.onHit?.(2.4);wave(a.copy(K.at).clone(),64,26,1.3,1.1);FI.burst(G.NOW.head,calm?14:70,16,up,8,{g:5,s:.12,d:1.4})}
 {const k=ss(T_.full-.1,T_.full+.7,t)*(1-ss(T_.out-.2,T_.out+.7,t))*(t>T_.over-.02&&t<T_.last?0:1),q=.85+.35*K.hot;if(k>.01){const f=e1.set(sin(K.a),0,cos(K.a)),r=e2.set(-f.z,0,f.x);c.copy(G.NOW.head).addScaledVector(f,-3.4);c.y+=.8;
  for(let j=0;j<3;j++){const R=[6.6,8.4,4.6][j]*k*q,w=ST.time*[.5,-.35,.8][j];EX.copy(r).multiplyScalar(cos(w)*R).addScaledVector(up,sin(w)*R);EZ.copy(r).multiplyScalar(-sin(w)*R).addScaledVector(up,cos(w)*R);FI.flat(c,EX,EZ,j?FI.WARM:FI.HOT,4,k,j)}
  for(let i=0;i<24;i++){const w=i/24*PI*2+ST.time*.28,l=(i%3?2.2:4.4)*k*q*(1+.12*sin(ST.time*7+i*2)),R=6.9*k*q;b.copy(r).multiplyScalar(cos(w)).addScaledVector(up,sin(w));e3.copy(c).addScaledVector(b,R+l*.5);FI.tuft(e3,(i%3?.55:.85)*k,l*.62,1,i,b)}FI.spot(c,15*k*q,FI.WARM,0,.30*k)}
  /* and far above him the sky opens */const o=ss(T_.full,T_.full+1.4,t)*(1-ss(T_.hit+.4,T_.out,t));if(o>.01){for(let j=0;j<4;j++){const R=[62,46,31,17][j]*o,w=ST.time*(.12+.09*j)*(j%2?-1:1);c.set(K.at.x,K.at.y+74+j*5,K.at.z);EX.set(cos(w)*R,0,sin(w)*R);EZ.set(-EX.z,0,EX.x);FI.flat(c,EX,EZ,j%2?FI.HOT:FI.WARM,4,.8*o,j)}for(let i=0;i<40;i++){const w=i/40*PI*2-ST.time*.25,R=(50+8*sin(i*2.4))*o;c.set(K.at.x+cos(w)*R,K.at.y+73,K.at.z+sin(w)*R);b.set(-sin(w),-.25,cos(w)).normalize();FI.tuft(c,2.6*o,8*o,.9,i,b)}}}
 /* while he holds it, fire from all around runs into the point of his arrow */
 if(t>T_.both-.4&&!N.shot&&!calm){a.copy(G.NOW.string).addScaledVector(G.NOW.dir,X.ALEN*HS*G.TALL);for(let i=some(150,dt);i--;){b.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(rnd(6,13));FI.spark(a.x+b.x,a.y+b.y,a.z+b.z,-b.x*2.6,-b.y*2.6,-b.z*2.6,{d:.42,s:rnd(.06,.16),g:0,r:.4,c:Math.random()<.5?FI.HOT:FI.WARM})}FI.spot(a,mix(3,8,ss(T_.both,T_.shot,t)),FI.HOT,0,.5)}
 if(t>T_.bow&&!N.call){N.call=true;X.spell({slow:true,keep:()=>F.on==='king'&&F.t<T_.shot,aim:v=>v.copy(N.q),fire:(p,d)=>{N.shot=true;N.t=F.t;flash.copy(p);fromG.copy(G.NOW.string).addScaledVector(G.NOW.dir,X.ALEN*HS*G.TALL);N.b.copy(fromG);N.dir.copy(N.q).sub(fromG).normalize();if(!calm){N.ink=1;ST.onInk?.(true);ST.still=.12}shake=.4;ST.onHit?.(3)}})}
 /* the two arrows */
 if(N.shot&&!N.hit){const D=T_.hit-T_.shot,k=ss2((t-N.t)/D),e=k*k*.6+k*.4;if(N.ink&&t>N.t+.012){N.ink=0;ST.onInk?.(false)}/* both fly in a straight line and meet at the target */a.lerpVectors(flash,N.q,e);b.lerpVectors(fromG,N.q,e);N.b.copy(b);c.copy(N.dir);if(K.k>0)N.fly=[b.clone(),c.clone()];e1.copy(b).addScaledVector(c,-min(26,k*70));FI.ribbon(b,e1,1.2,.2,0,.8,1,.7,1);FI.spot(b,9,FI.HOT,0,.6);FI.ribbon(a,e2.copy(a).addScaledVector(c,-min(7,k*30)),.3,.05,0,.8,1,.8,2);for(let i=some(260,dt);i--;)FI.spark(b.x+rnd(-1,1),b.y+rnd(-1,1),b.z+rnd(-1,1),rnd(-4,4),rnd(-2,4),rnd(-4,4),{k:3,s:rnd(.2,.6),d:rnd(.3,.8),g:-1});
  if(k>=1){N.hit=true;strikeAll();shake=calm?0:.9;if(!calm){ST.still=.09;N.ink=2;N.inkT=F.t;ST.onInk?.(true)}}}else N.fly=null;
 if(N.ink===2&&t>N.inkT+.008){N.ink=0;ST.onInk?.(false)}
 if(t>T_.bow2){K.nod=.62*ss(T_.bow2,T_.out+.3,t);if(t>T_.bow2+.2&&B.call)X.stop()}
 K.burn=K.only?K.burn:ss(T_.out,T_.end-.35,t);K.hot=ss(T_.bow,T_.shot,t)*(1-ss(T_.hit,T_.out,t));
 if(t>T_.out&&!calm)for(let i=some(170*(1-ss(T_.end-.9,T_.end,t)),dt);i--;){const y=rnd(4,40),r=rnd(0,9),q=rnd(0,6.283);FI.spark(K.at.x+cos(q)*r,K.at.y+y,K.at.z+sin(q)*r,rnd(-1,1),rnd(.5,3),rnd(-1,1),{d:rnd(1,2),s:rnd(.05,.11),g:.5,c:Math.random()<.5?FI.HOT:FI.WARM})}
 /* embers float upwards, his eyes burn, flames wind round him */
 for(let i=some(t<T_.bow?26:12,dt);i--;){const q=rnd(0,6.283),r=rnd(.6,7);FI.spark(N.x+cos(q)*r,N.y+rnd(0,1),N.z+sin(q)*r,0,rnd(.5,1.8),0,{d:rnd(1.2,2.4),s:rnd(.012,.03),g:-.4,c:Math.random()<.5?FI.HOT:FI.WARM})}
 {const k=ss(T_.rage+.1,T_.rage+.4,t)*(1-ss(T_.out,T_.out+.6,t));N.eyes=k}
 {const k=ss(T_.hand-.35,T_.rise,t)*(1-ss(T_.bow-.2,T_.bow+.5,t));if(k>.02){for(let j=0;j<3;j++)for(let i=0;i<=30;i++){const u=i/30,q=u*8+j*2.094+t*7,r=(1.0-.35*u)*(.6+.4*k);b.set(N.x+cos(q)*r,N.y+u*2.5*k,N.z+sin(q)*r);if(i)FI.ribbon(a,b,.045*sin(u*PI)+.01,.045*sin(u*PI)+.01,u*.8,u*.8+.05,.95,.95,j);a.copy(b)}glow(N,3.4*k,.6*k)}}
 if(t>=T_.end)wake()};
/* where it strikes, a dome of fire rolls over the whole field */
const DOME={t:99,p:V(0,0,0)},R1=18;let dome,RD=R1;
const strikeAll=()=>{const p=N.p;/* the further away, the larger */RD=max(17,min(30,N.d*.7));DOME.t=0;DOME.p.copy(p);DOME.g=Array.from({length:calm?16:44},(_,i)=>{const w=i*2.4,r=RD*.86*Math.sqrt((i+.5)/44),x=p.x+cos(w)*r,z=p.z+sin(w)*r;return{x,z,y:max(ground2(x,z,p.y),WATER(x,z)),h:rnd(.8,2.1)}});blow(p,RD,30,2.6,{hit:3})};
const doming=dt=>{const o=DOME;if(o.t>6.5){dome.visible=false;return}const t=o.t+=dt,p=o.p,R=RD*(1-Math.exp(-t*3.4)),u=t/1.75;dome.visible=u<1;if(u<1){dome.position.copy(p);dome.scale.set(R,R*(.78+.1*u),R);dome.material.uniforms.u.value=u;dome.material.uniforms.t.value=calm?1:ST.time}
 if(t<.5)FI.spot(a.copy(p).setY(p.y+3),RD*1.9*(1-t*1.6),FI.HOT,0,(calm?.4:.95)*(1-t*2));
 /* a pillar in the middle, and a wave of flames along the ground */
 {const k=ss(0,.12,t)*(1-ss(1.0,2.0,t));if(k>.02)for(let j=0;j<5;j++)for(let i=0;i<=12;i++){const u=i/12,q=u*5+j*1.257+t*5,r=mix(3.2,1.1,u)*k*(j?1:0);b.set(p.x+cos(q)*r,p.y-1+u*34*min(1,t*5),p.z+sin(q)*r);const w=(j?1.5:3.0)*mix(1.2,.55,u)*k;if(i)FI.ribbon(a,b,w,w,u*.55-.05,u*.55,1,1,j);a.copy(b)}}
 /* a ring of light races over the land, and smaller pillars break out of the ground one after the other */
 if(t<1.3){const r=RD*(.3+2.1*ss2(t/1.3)),k=1-t/1.3;for(let j=0;j<2;j++){const q=r*(1-.12*j);c.set(p.x,p.y+.5+j,p.z);EX.set(q,0,0);EZ.set(0,0,q);FI.flat(c,EX,EZ,j?FI.WARM:FI.HOT,4,k)}}
 for(let i=0;i<9;i++){const u=t-.30-i*.11;if(u<0||u>.95)continue;const k=ss(0,.12,u)*(1-ss(.4,.95,u)),w=i*2.4+.6,r=RD*(.42+.45*((i*.618)%1)),x=p.x+cos(w)*r,z=p.z+sin(w)*r,y=ground2(x,z,p.y),h=RD*(.6+.3*(i%3))*min(1,u*6);for(let j=0;j<3;j++)for(let m=0;m<=6;m++){const g=m/6,q=g*4+j*2.094+t*6,l=(j?.7:0)*k;b.set(x+cos(q)*l,y-.5+g*h,z+sin(q)*l);if(m)FI.ribbon(a,b,.8*k*mix(1.2,.5,g),.8*k*mix(1.2,.5,g),g*.6-.1,g*.6,1,1,i+j);a.copy(b)}}
 /* afterwards it rains embers */if(t>.5&&t<4.6&&!calm)for(let i=some(90,dt);i--;){const w=rnd(0,6.283),r=RD*1.5*Math.sqrt(Math.random());FI.spark(p.x+cos(w)*r,p.y+rnd(9,24),p.z+sin(w)*r,rnd(-1,1),rnd(-5,-2),rnd(-1,1),{d:rnd(1.4,2.6),s:rnd(.05,.12),g:1.2,c:Math.random()<.4?FI.HOT:FI.WARM})}
 if(t<1.1){const N=48;for(let i=0;i<N;i++){const w=i/N*6.283;a.set(p.x+cos(w)*R,0,p.z+sin(w)*R);a.y=ground2(a.x,a.z,p.y)+1.1;b.set(cos(w)*.5,1,sin(w)*.5).normalize();FI.tuft(a,1.5*(1-t*.5),2.3*(1-t*.6),1,i,b)}}
 const g=ss(.3,.9,t)*(1-ss(4.2,6.4,t));if(g>.02){o.g.forEach((f,i)=>{const h=f.h*g*(.8+.25*sin(ST.time*(5+i%4)+i));a.set(f.x,f.y+h*.42,f.z);FI.tuft(a,.40*h,.66*h,1,i)});glow(p,RD,.45*g);for(let i=some(26*g,dt);i--;){const f=o.g[Math.random()*o.g.length|0];FI.spark(f.x,f.y+.5,f.z,rnd(-.4,.4),rnd(1,3),rnd(-.4,.4),{d:rnd(1,2),s:.03})}}};
/* the light of the hour: a dark red sky. It is pushed there anew in every frame, and drifts back by itself when he is done */
const RED={sun:'#ff9a5c',sky:'#a03a30',ground:'#4a1410',top:'#360710',low:'#8e1c12',disc:'#ff5a2a',ca:'#7a2418',cb:'#3c0a0c'},RC=Object.fromEntries(Object.entries(RED).map(([k,v])=>[k,new T.Color(v)]));
const mood=k=>{for(const n in RC)now[n].lerp(RC[n],k);now.sunI=mix(now.sunI,1.5,k);now.ambI=mix(now.ambI,1.0,k);now.hatch=mix(now.hatch,.8,k)};
/* the three great shots of the giant: from where (start, end) and how high the camera may go to look over the roofs. The side and the height with the clearest view are picked before it begins */
const WIDE=[0,.35,-.35,.7,-.7,1.1,-1.1],SHOTS=[{a:[17,36,14],b:[14,32,12],swing:WIDE},{a:[5,-12.5,2.4],b:[4,-11,2.1],swing:[0,.3,-.3,.55,-.55]},{a:[12,-19,2.2],b:[10,-17,2.8],swing:WIDE}],chest=o=>o.set(K.at.x,K.at.y+21,K.at.z);
const sight=(p,q)=>{e1.copy(q).sub(p);const D=e1.length();e1.divideScalar(D);return min(1,castFar(p.x,p.y,p.z,e1.x,e1.y,e1.z,D)/D)};
/* e: the start or the end of a shot, from the side sd, swung round by g and lifted by up */
const stand=(o,e,sd,g,up,far)=>{const f=e[0]-o.f,r=e[1]*sd*far,c=cos(g*sd),n=sin(g*sd);return spot(CP2,o.f+(f*c-r*n)*(far>1?far:1),f*n+r*c,e[2]+up)},CP2=V(0,0,0);
const seen=(o,at,m)=>{let g=0;for(const y of m){a.set(K.at.x,K.at.y+y,K.at.z);g+=sight(a,at)>.98?1:0}g/=m.length;if(o.on)a.set(N.p.x,N.p.y+7,N.p.z);else a.set(N.x,N.y+1.7,N.z);return g+(o.on?.9:.4)*(sight(a,at)>.98)};
const frame=o=>{const l=[];for(const sd of[1,-1])for(const g of o.swing)for(const up of[0,8,20])for(const far of[1,1.3])l.push({s:sd*N.s,g,up,far,q:seen(o,stand(o,o.a,sd*N.s,g,up,far),[21,33])-up*.009-abs(g)*.18-(sd<0?.02:0)-(far-1)*.2});
 l.sort((x,y)=>y.q-x.q);let top=-9;for(const c of l.slice(0,7)){const q=c.q+seen(o,stand(o,o.b,c.s,c.g,c.up,c.far),[11,21,33]);if(q>top){top=q;o.pick=c}}};
const shot=(i,k)=>{const o=SHOTS[i],c=o.pick||{s:N.s,g:0,up:0,far:1};CP.copy(stand(o,o.a,c.s,c.g,c.up,c.far)).lerp(stand(o,o.b,c.s,c.g,c.up,c.far),k);return c.up};
/* where the camera is, shot by shot */
const CP=V(0,0,0),CL=V(0,0,0);let fov=0;
/* a place seen from the king himself: f in front of him, r to his right, h above the ground he stands on */
const by=(o,f,r,h)=>{const s=sin(K.a),c=cos(K.a);return o.set(K.at.x+s*f-c*r,K.at.y+h,K.at.z+c*f+s*r)};
/* of several places near the prince the first with a free view of him (or the freest), so that no wall stands in the picture */
const roomy=l=>{let best=l[0],top=-1;for(const o of l){a.set(N.x,N.y+1.7,N.z);const q=sight(a,spot(CP2,...o));if(q>top+.04){top=q;best=o}if(q>.98)break}roomy.q=top;return best};
const film=(cam,dt)=>{const t=F.t;if(t<.05||!fov)fov=cam.fov;if(t>T_.end-.7){if(abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}return}
 const E=(p,q)=>ss(p,q,t),lin=(p,q)=>ss2((t-p)/(q-p)),s=N.s,h=MP[bi('Head')];let z=50,org=null,roll=0,gap=.35;
 mood((1-Math.exp(-dt*80))*ss(0,.7,t)*(1-ss(T_.out,T_.end-.3,t)));
 /* his face */
 if(t<T_.hand-.38){const k=E(0,T_.hand-.38);spot(CP,mix(1.75,1.25,k),mix(.62,.34,k)*s,mix(1.62,1.80,k));X.toWorld(CL,a.copy(h).setY(h.y+8));z=mix(34,29,k)}
 /* the hand strikes the ground behind him */
 else if(t<T_.rise){const k=E(T_.hand-.38,T_.rise);/* above the flowers of a meadow */if(!N.hand)N.hand=roomy([[6,-2.4*s,3.2],[6,2.4*s,3.2],[6.4,0,3.4],[5,-3.6*s,4.6],[5,3.6*s,4.6]]);const o=N.hand;spot(CP,o[0]*mix(1,.88,k),o[1],o[2]-.2*k);spot(CL,-3,1.2*s,2.3);z=56;org=0}
 /* the king grows, and the view falls back until the prince is tiny */
 else if(t<T_.full+.35){const k=E(T_.rise,T_.full+.2);spot(CP,mix(2.3,28,k),mix(.9,8,k)*s,mix(2.7,5.2,k));spot(CL,mix(-1,-9,k),0,mix(2.3,18.5,k));z=mix(58,64,k);org=0}
 /* eye to eye with him */
 else if(t<T_.side){const k=lin(T_.full+.35,T_.side);by(CP,mix(17,13.5,k),mix(6,3.4,k)*s,mix(24,27.5,k));CL.copy(G.NOW.head);CL.y+=1.2;z=mix(46,40,k);org=1;roll=mix(.10,.03,k)*s}
 /* both draw */
 else if(t<T_.both){const k=lin(T_.side,T_.both);shot(0,k);spot(CL,mix(-1,1,k),0,mix(17,15,k));z=60;org=1}
 /* the prince in front, and behind him the king in the same pose */
 else if(t<T_.over){const k=lin(T_.both,T_.over),u=shot(1,k);spot(CL,-4,0,mix(12.2,11.6,k)+u*.35);z=mix(86,82,k);org=1}
 /* over the shoulder of the king, along his arrow, down to the target */
 else if(t<T_.last){const k=lin(T_.over,T_.last);c.crossVectors(G.NOW.dir,up).normalize();CP.copy(G.NOW.string).addScaledVector(G.NOW.dir,mix(-15,-11,k)).addScaledVector(c,mix(7,5.4,k)).addScaledVector(up,mix(7,5.2,k));CL.copy(N.q);z=mix(62,50,k);org=1;roll=-.05*s*(1-k)}
 /* the shot, from the side, as a cut of ink */
 else if(t<T_.shot+.18){const k=lin(T_.last,T_.shot+.18);shot(0,k);CP.lerp(chest(a),mix(.10,.16,k));spot(CL,4,0,17);z=56;org=1}
 /* the view flies with the arrow */
 else if(t<T_.hit&&N.shot){const k=lin(T_.shot+.18,T_.hit);c.crossVectors(N.dir,up).normalize();CP.copy(N.b).addScaledVector(N.dir,mix(-19,-25,k)).addScaledVector(c,mix(10,8,k)).addScaledVector(up,mix(5,7,k));CL.copy(N.b).lerp(N.q,.55);z=mix(62,84,k*k);org=N.b;roll=mix(-.16,.06,k)*s}
 /* from far to the side: the king on one hand, the burning field on the other */
 else if(t<T_.near){const k=lin(T_.hit,T_.near);shot(3,k);spot(CL,SHOTS[3].f+N.d*mix(.08,0,k),0,mix(14,16,k));z=mix(66,70,k);org=1}
 /* the prince before his work */
 else if(t<T_.out-.25){const k=lin(T_.near,T_.out-.25);if(!N.near){const g=N.o?-Math.sign(N.o):s;N.near=roomy([[-4.2,1.7*g,2.4],[-4.2,-1.7*g,2.4],[-3.4,2.8*g,3.4],[-3.4,-2.8*g,3.4],[-2.4,3.8*g,3.2],[-2.4,-3.8*g,3.2],[-3.2,0,4.6]]);/* a house right behind him: then from the front, with the king above him */if(roomy.q<.9){N.near=roomy([[4.6,-1.8*s,1.1],[4.6,1.8*s,1.1],[4.6,0,1.1]]);N.near.front=true}}const o=N.near;spot(CP,o[0]*mix(.86,1.14,k),o[1]*mix(.9,1.1,k),o[2]+mix(-.3,.3,k));if(o.front)spot(CL,-3,0,mix(3.2,3.8,k));else{/* tilted so that he stands in the picture and the fire before him */const D=hypot(N.p.x-CP.x,N.p.z-CP.z);CL.set(N.p.x,CP.y-D*mix(.13,.05,k),N.p.z)}z=mix(58,62,k);org=0}
 /* the king bows his head and burns away */
 else{const k=lin(T_.out-.25,T_.end-.7);shot(2,k);spot(CL,-7,0,mix(19,15,k));z=64;org=1}
 if(org!==null){if(org===1)chest(a);else if(org===0)a.set(N.x,N.y+1.7,N.z);else a.copy(org);b.copy(CP).sub(a);const D=b.length();b.divideScalar(D);const q=castFar(a.x,a.y,a.z,b.x,b.y,b.z,D+.3);if(q<D+.3)CP.copy(a).addScaledVector(b,max(.2,q-(org===1?2:D>12?1.4:gap)))}CP.y=max(CP.y,H(CP.x,CP.z)+.5,WATER(CP.x,CP.z)+.5);
 cam.position.copy(CP);cam.lookAt(CL);if(abs(roll)>.001)cam.rotateZ(roll);if(abs(cam.fov-z)>.01){cam.fov=z;cam.updateProjectionMatrix()}
 if(shake>.002&&!calm)for(const k of['x','y','z'])cam.position[k]+=(Math.random()-.5)*shake*.55;cam.updateMatrixWorld()};
const wake=()=>{F.on=null;F.held=false;F.face?.(false);ST.cine=null;ST.onInk?.(false);ST.onFilm?.(false);ST.onNight?.(false);N.eyes=0;N.fly=null;G.end();if(B.spell)X.stop();if(N.fpv){N.fpv=false;if(ST.mode==='play'){setView(true);ST.onView?.()}}size()};
/* the scene can be cut short once it has begun. What it does, it does */
const skip=()=>{if(F.t<1||F.t>T_.out)return;if(!N.hit)strikeAll();wake()};

/* =============== WHAT THE REST OF THE GAME CALLS =============== */
const FN=[null,callRain,callRing,callLeap,king];let last={mx:0,mz:0,m:0};
export const press=i=>{if(F.on==='king'){if(i===4)skip();return false}if(!i)return X.press(0);
 if(!able()||B.spell||F.on&&i>2){return false}if(i===4?F.power<1:cd[i]>0){ST.onNotYet?.(i);return false}if(i===4&&(!P.gr||P.swim)){ST.onNotYet?.(4);ST.onSay?.('Stand on the ground to call the First King');return false}
 P.flip=0;P.charge=0;FN[i]();if(i<4)cd[i]=DEEDS[i].cool;return true};
export const release=i=>X.release(i);
/* a jump ends the hovering, and he flies on. true: the jump is swallowed */
export const hop=()=>{if(F.on==='king'){skip();return true}if(F.on==='leap'){if(F.t>UP)land(true);return true}return false};
export const move=(dt,mx,mz,m)=>{last={mx,mz,m};return X.steer(dt,mx,mz,m)};
export const hold=dt=>{if(!F.held)return false;{const{f,s,k}=wish(),x=-sin(ST.yaw)*f+cos(ST.yaw)*s,z=-cos(ST.yaw)*f-sin(ST.yaw)*s,l=hypot(x,z);last={mx:l?x/l:0,mz:l?z/l:0,m:min(1,l)*k}}F.on==='king'?enthroned(dt):leaping(dt);return true};
const HE=bi('Head'),qh=new T.Quaternion();
/* before the great attack his head sinks, and comes up with another face */
export const pose=()=>{if(F.on!=='king')return;const t=F.t,k=ss(0,.45,t)*(1-ss(T_.rage-.1,T_.rage+.22,t));if(k>.01)for(const[n,o]of[['Neck',.22],['Head',.42]])twist(n,qh.setFromAxisAngle(a.set(1,0,0),o*k));const j=ss(T_.out,T_.out+.6,t)*(1-ss(T_.end-.6,T_.end,t))*.18;if(j>.01)twist('Head',qh.setFromAxisAngle(a.set(1,0,0),j))};
export const view=c=>{if(!ST.cine){const k=lift();if(k>.01){c.rotateX(.13*k);c.updateMatrixWorld()}if(shake>.002&&!calm)for(const k of['x','y'])c.position[k]+=(Math.random()-.5)*shake*.6}shake*=.88};
export const after=dt=>{for(let i=1;i<4;i++)if(cd[i]>0&&(cd[i]=max(0,cd[i]-dt))===0)ST.onReady?.(i);if(ST.mode==='play'&&!ST.open)charge(dt/55);
 if(F.on==='king')reigning(dt);raining(dt);ringing(dt);doming(dt);G.after();if(N.fly&&K.on)G.fly(N.fly[0],N.fly[1],1);
 if(N.eyes>.02){qh.copy(MQ[HE]).multiply(q1.copy(BQ[HE]).invert());for(const s of[1,-1]){a.set(s*3.95,13.4,9.8).applyQuaternion(qh).add(MP[HE]);X.toWorld(b,a);FI.spot(b,.10*N.eyes,FI.HOT,0,.55*N.eyes);c.set(s*.8,.35,-.45).applyQuaternion(qh).applyAxisAngle(up,P.a);a.copy(b);for(let i=1;i<=4;i++){e1.copy(b).addScaledVector(c,i*.040*N.eyes).addScaledVector(up,.010*i*i*N.eyes+.007*sin(ST.time*15+i+s));FI.ribbon(a,e1,.012*(1-(i-1)/4.4),.012*(1-i/4.4),(i-1)/4,i/4,.96,.9,i);a.copy(e1)}}}};
/* while the sky is open the view goes back and up a little */
const lift=()=>ss(.1,.8,RAIN.t)*(1-ss(LAST+.2,LAND+1,RAIN.t));export const zoom=()=>1+.55*lift();
/* how much of the fire shows in the lines on his arms */
export const blaze=()=>F.on==='king'?ss(T_.rage,T_.rage+.6,F.t)*(1-ss(T_.out,T_.end,F.t)):F.on==='leap'?.7:0;
export const reset=()=>{if(F.on==='king')wake();F.on=null;F.held=false;B.gift=false;RAIN.t=99;UPS.t=9;BIGA.t=99;RI.t=99;RI.fly=null;DOME.t=99;for(const o of DROPS)o.t=9;G.end();for(const m of parts())if(m)m.visible=false;shake=0;X.reset()};
export const parts=()=>[rain,crownM,dome,...G.parts()];
export const make=()=>{const[,arrow]=X.shapes();rain=new T.InstancedMesh(arrow,FI.flameM(),ND+2);
 /* one point of the crown: a thorn of gold with two smaller ones beside it, 3.3 m high */
 {const L=[];let id=0;const gold=(p,w,d,n)=>L.push([FI.solid(p,w,d,2,0,n),id,2],[FI.solid(p,w,d,3,.035,n),id++,3]);gold([V(0,-.6,0),V(0,.7,.10),V(0,1.9,.02),V(0,3.2,.26)],t=>.34*(1-t)**.7+.02,t=>.20*(1-t)**.6+.02,10);for(const s of[1,-1])gold([V(s*.18,-.4,0),V(s*.52,.5,.08),V(s*.60,1.05,.05),V(s*.86,1.65,.18)],t=>.17*(1-t)+.02,t=>.12*(1-t)+.02,8);crownM=new T.InstancedMesh(FI.shape(L),FI.flameM(),NP)}
 dome=new T.Mesh(new T.SphereGeometry(1,40,18,0,PI*2,0,PI*.52),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{u:{value:0},t:{value:0}},vertexShader:'varying vec3 p,N,E;void main(){p=position;vec4 W=modelMatrix*vec4(position,1.);N=normalize(mat3(modelMatrix)*normal);E=cameraPosition-W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}',
  fragmentShader:`uniform float u,t;varying vec3 p,N,E;float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 q=vec2(p.x+p.z*.6,p.y-p.z*.35);float n=n2(q*4.+vec2(0.,-t*2.))*.6+n2(q*10.+vec2(3.,-t*4.))*.4,f=1.-abs(dot(normalize(N),normalize(E)));float left=1.15-u*1.3-n*.55*smoothstep(.1,.6,u);if(left<0.)discard;float g=f*.7+n*.55-u*.35;vec3 c=left<.05?vec3(.45,.03,.01):g>.72?vec3(1.,.95,.62):g>.52?vec3(1.,.66,.12):g>.30?vec3(1.,.33,.03):vec3(.82,.11,.015);gl_FragColor=vec4(c,left<.05?.95:mix(.62,.95,smoothstep(.2,.7,g)));
#include <colorspace_fragment>
}`}));dome.renderOrder=20;for(const m of[rain,crownM,dome]){m.frustumCulled=false;m.visible=false}for(const m of[rain,crownM])m.instanceMatrix.setUsage(T.DynamicDrawUsage);const n=G.make();B.hurt=d=>charge(.035*d);
 /* the shaders are made ready now, so that the first great attack does not make the picture stutter */const s=new T.Scene(),l=parts();for(const m of l)m.visible=true;s.add(...l);try{R.compile(s,cam,S)}catch(e){}for(const m of l){m.visible=false;m.removeFromParent()}return n};
