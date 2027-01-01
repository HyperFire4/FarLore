/* Water as Naia throws it: drops, rings of foam, crowns that jump up where something falls in, streams that wind through the air.
   All of it is laid into the one mesh of fight/ink.js, so it costs one drawing however much there is. Metres in the world */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,V,calm,now} from '../world/palette.js';
import {A} from '../world/region.js';
import {H,WATER} from '../world/land.js';
import {cam} from '../world/ink.js';
import {floorAt} from '../world/collide.js';
import * as I from '../fight/ink.js';
const C=s=>{const c=new T.Color(s);return[c.r,c.g,c.b]};
/* the same colours all the time, a little darker at night */
const PAINT={SEA:'#1fa3d0',DEEP:'#0f6fa8',LIGHT:'#7fe6f6',FOAM:'#eafcff'},DAY=Object.fromEntries(Object.entries(PAINT).map(([k,v])=>[k,C(v)]));
export const SEA=[...DAY.SEA],DEEP=[...DAY.DEEP],LIGHT=[...DAY.LIGHT],FOAM=[...DAY.FOAM],TINT={k:1};
const MINE={SEA,DEEP,LIGHT,FOAM},COLS=[SEA,LIGHT,FOAM,SEA,DEEP];
export const rnd=(a,b)=>a+(b-a)*Math.random(),few=n=>calm?Math.ceil(n/4):n;
const a=V(0,0,0),b=V(0,0,0),c=V(0,0,0),e=V(0,0,0),f=V(0,0,0),UP=V(0,1,0);
/* the ground near a height, cheaply, and how it slopes there */
export const land=(x,z,y)=>{const g=max(A.ground(x,z,y+1.2),floorAt(x,z,y+.6,.5));return max(g>y-6?g:H(x,z)>y+4?y:H(x,z),WATER(x,z))};
export const slope=(x,z,y,o)=>{const d=.5,hx=land(x+d,z,y)-land(x-d,z,y),hz=land(x,z+d,y)-land(x,z-d,y);return o.set(-hx,2*d,-hz).normalize()};

/* ---- drops ---- thrown from p; dir: where most of them go */
export const drop=(x,y,z,vx,vy,vz,s=.05,d=.7,o)=>I.bit(x,y,z,vx,vy,vz,{k:13,s,l:1.9,dart:1,d,g:13,r:.7,c:COLS[Math.random()*5|0],w:0,...o});
export const splashOut=(p,n,sp,o={})=>{for(let i=0;i<few(n);i++){const q=rnd(0,6.28),u=rnd(.15,1),k=rnd(.35,1)*sp,x=cos(q)*(o.r??.2),z=sin(q)*(o.r??.2);drop(p.x+x,p.y+(o.h?rnd(0,o.h):0)+.05,p.z+z,cos(q)*k*(1-u*.55)+(o.vx||0),u*k*(o.up??1),sin(q)*k*(1-u*.55)+(o.vz||0),rnd(.03,.09)*(o.s??1),rnd(.45,1),o.o)}};

/* ---- rings of foam on the ground ---- */
const RINGS=[];export const ripple=(x,y,z,r,o={})=>{RINGS.push({p:V(x,y+.06,z),n:o.flat?UP.clone():slope(x,z,y,V(0,0,0)),r,t:-(o.wait||0),d:.7,a:.95,seed:Math.random()*9|0,...o});if(RINGS.length>40)RINGS.shift()};
const rings=dt=>{for(let i=RINGS.length-1;i>=0;i--){const o=RINGS[i];o.t+=dt;if(o.t<0)continue;if(o.t>o.d){RINGS.splice(i,1);continue}const u=o.t/o.d,r=o.r*(1-(1-u)**2.2);a.set(1,0,0).addScaledVector(o.n,-o.n.x).normalize().multiplyScalar(r);b.crossVectors(o.n,a);I.piece(o.p,a,b,LIGHT,14,o.a,o.seed+min(.99,u))}};

/* ---- crowns ---- a circle of tongues that shoots up, leans out and falls back. n: how many tongues, wide: how far they lean out */
const CROWNS=[],TP=Array.from({length:6},()=>V(0,0,0));
export const crown=(p,r,h,o={})=>{const n=o.n??max(7,min(18,r*9|0));CROWNS.push({p:p.clone(),r,h,t:-(o.wait||0),d:.5+.11*h,wide:.55,nx:0,nz:0,q:rnd(0,6),l:Array.from({length:n},()=>[rnd(.62,1.1),rnd(-.16,.16),rnd(0,9)]),...o});if(CROWNS.length>12)CROWNS.shift()};
const crowns=dt=>{for(let i=CROWNS.length-1;i>=0;i--){const o=CROWNS[i];o.t+=dt;if(o.t<0)continue;if(o.t>o.d){CROWNS.splice(i,1);continue}const u=o.t/o.d,k=sin(min(1,u*1.05+.1)*PI)**.8,n=o.l.length;
 o.l.forEach(([m,w,s],j)=>{const q=o.q+(j+w)/n*PI*2,x=cos(q),z=sin(q),h=o.h*m*k,r0=o.r*(.55+.5*u),lean=o.wide*o.h*(.35+.9*u)*m;for(let g=0;g<6;g++){const v=g/5;TP[g].set(o.p.x+x*(r0+lean*v*v)+o.nx*v*h,o.p.y-.12+h*(v*1.25-.25*v*v)-u*u*o.h*.25*v,o.p.z+z*(r0+lean*v*v)+o.nz*v*h)}const wd=o.r*PI/n*1.25;I.strand(TP,6,v=>wd*(1-v**1.6*.86)*(1-.45*u),j%3?SEA:LIGHT,min(1,(1-u)*3),12,s+ST.time*-2.2,null,0,.8)})}};
/* all of it together: she arrives, or something heavy falls in */
export const splash=(p,k=1,o={})=>{crown(p,.5*k,1.15*k,o);if(k>.7)crown(p,.28*k,1.75*k,{...o,wide:.16,wait:.04,n:7});ripple(p.x,p.y,p.z,2.1*k);ripple(p.x,p.y,p.z,3.2*k,{wait:.12,a:.7,d:.9});splashOut(p,26*k,6.5*Math.sqrt(k),{r:.35*k})};

/* ---- streams ---- water that runs along a way from a to b and winds round it. at(u,o): the place at 0 to 1 */
const STREAMS=[],SN=22,SP_=Array.from({length:SN},()=>V(0,0,0));
export const stream=o=>{STREAMS.push({head:0,tail:0,w:.2,r:.26,turns:.9,long:7,seed:rnd(0,9),n:3,al:1,...o});if(STREAMS.length>10)STREAMS.shift();return STREAMS.at(-1)};
const streams=dt=>{for(let i=STREAMS.length-1;i>=0;i--){const o=STREAMS[i];o.step?.(dt,o);if(!o.step)o.head=min(1,o.head+dt/o.d);const L=o.len;/* the end follows, and runs on when the head is there */o.tail=o.head<1?max(o.tail,o.head-o.long/L):o.tail+dt*max(1/(o.out??.22)*.6,(1-o.tail)*9);if(o.tail>=1||o.dead){STREAMS.splice(i,1);continue}
 for(let s=0;s<o.n;s++){for(let j=0;j<SN;j++){const u=mix(o.tail,o.head,j/(SN-1));o.at(u,SP_[j])}
  /* beside the way */for(let j=0;j<SN;j++){const p=SP_[j],q=SP_[min(SN-1,j+1)],r=SP_[max(0,j-1)];e.copy(q).sub(r);if(e.lengthSq()<1e-9)e.set(0,0,1);e.normalize();f.crossVectors(e,abs(e.y)>.9?c.set(1,0,0):UP).normalize();c.crossVectors(f,e);const u=j/(SN-1),d=mix(o.tail,o.head,u)*L,g=d*o.turns+s*PI*2/o.n-ST.time*9,R=o.r*sin(min(1,u*1.1+.05)*PI*.55+.1)*(s||o.n<2?1:.3);(p.off??=V(0,0,0)).copy(f).multiplyScalar(cos(g)*R).addScaledVector(c,sin(g)*R)}
  for(const p of SP_)p.add(p.off);const d0=o.tail*L;I.strand(SP_,SN,u=>o.w*(s?.8:1.25)*sin(min(1,u*.93+.05)*PI)**.55*(.35+.65*u),s%2?LIGHT:SEA,o.al,12,o.seed+s*3,null,d0*.45-ST.time*1.2,(d0+(o.head-o.tail)*L)*.45-ST.time*1.2)}}};
/* a round drop that stays where it is for one frame: for shapes laid out by others */
export const blob=(p,r,al=1,col=SEA)=>I.faceEye(p,r,col,13,al);
/* a band of water on the ground round p */
const GP=Array.from({length:49},()=>V(0,0,0));export const circle=(p,r,w,al,o={})=>{const n=49;for(let i=0;i<n;i++){const q=i/(n-1)*PI*2,x=p.x+cos(q)*r,z=p.z+sin(q)*r;GP[i].set(x,(o.flat?p.y:land(x,z,p.y))+.07+(o.wave?o.wave*sin(q*6+ST.time*5):0),z)}for(let i=0;i<n;i++){const q=i/(n-1)*PI*2;GP[i].side=null}
 /* each stretch lies flat */let x0,z0,x1,z1;for(let i=0;i<n-1;i++){const q0=i/(n-1)*PI*2,q1=(i+1)/(n-1)*PI*2;a.set(p.x+cos(q0)*(r-w),GP[i].y,p.z+sin(q0)*(r-w));b.set(p.x+cos(q0)*(r+w),GP[i].y,p.z+sin(q0)*(r+w));c.set(p.x+cos(q1)*(r-w),GP[i+1].y,p.z+sin(q1)*(r-w));e.set(p.x+cos(q1)*(r+w),GP[i+1].y,p.z+sin(q1)*(r+w));flat(a,b,c,e,q0*r*.5-ST.time*(o.sp??1.5),q1*r*.5-ST.time*(o.sp??1.5),al,o.c??LIGHT)}};
/* stretch counts across from 0 to 1, water from -1 to 1: two halves */
const m0=V(0,0,0),m1=V(0,0,0),flat=(a0,b0,a1,b1,u0,u1,al,col)=>{m0.addVectors(a0,b0).multiplyScalar(.5);m1.addVectors(a1,b1).multiplyScalar(.5);I.stretch(m0,a0,m1,a1,u0,u1,col,al,al,12,3);I.stretch(m0,b0,m1,b1,u0,u1,col,al,al,12,3)};
export const drawWater=dt=>{const k=mix(1,.55,now.night);TINT.k=k;for(const n in MINE)for(let j=0;j<3;j++)MINE[n][j]=DAY[n][j]*k;rings(dt);crowns(dt);streams(dt)};
export const clearWater=()=>{RINGS.length=CROWNS.length=STREAMS.length=0};
