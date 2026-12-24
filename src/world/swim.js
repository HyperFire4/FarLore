/* Swimming freely through the open sea, up and down as well as along: he goes where the view looks. Used in places that have a sea
   (sea, in finish: tells whether a point lies in open water). Leaving the water into the air of a dome he simply falls or glides on */
import {ST,P,key,dives,rises} from './state.js';
import {sin,cos,abs,min,max,hypot,atan2,asin,mix,ss,calm} from './palette.js';
import {push,strike} from './collide.js';
import {WHO} from './hero.js';

/* velocity through the water, the bow of the body, and how long a dash still lasts */
export const SW={x:0,y:0,z:0,tilt:0,dash:0,cool:0,up:0,flow:0,t:0};
const PACE=11.5,FAST=25,DASH=46;
export const dash=()=>{if(SW.cool>0)return;SW.dash=.5;SW.cool=1.1;ST.onDash?.()};
export const enter=()=>{Object.assign(SW,{x:sin(P.a)*P.v,y:max(-26,min(16,P.vy)),z:cos(P.a)*P.v,t:0,up:0,dash:0});P.gl=P.dive=false;P.turn=P.roll=P.act=P.swing=null;P.flip=P.fling=0;P.wind=0;WHO.kit?.release()};
/* out of the water: the speed goes with him */
export const exit=high=>{P.v=min(16,hypot(SW.x,SW.z));if(P.v>.5)P.a=atan2(SW.x,SW.z);P.vy=max(-14,min(11,SW.y));P.gr=false;P.swim=false;if(high>4&&P.vy<7){P.gl=true;P.v=max(P.v,9)}};
export const swim=(dt,f,s,k,run,A,floorY)=>{SW.t+=dt;SW.cool-=dt;
 /* looking up or down steers him. Close to level he keeps his depth */
 const e=ST.pitch-(ST.FPV?0:.08),d=max(0,abs(e)-.10)*(e<0?-1:1),p=max(-1.35,min(1.35,d*1.12)),cy=cos(ST.yaw),sy=sin(ST.yaw),up=(key.Space||rises.size?1:0)-(key.KeyE||key.ControlLeft||dives.has('touch')||dives.has('pad')||dives.has('phone')?1:0);
 let x=-sy*f*cos(p)+cy*s,y=-sin(p)*f,z=-cy*f*cos(p)-sy*s;const l=hypot(x,y,z);y+=up*.85;const m=hypot(x,y,z);if(m>1){x/=m;y/=m;z/=m}
 let v=run?FAST:PACE;if(SW.dash>0){SW.dash-=dt;v=DASH;if(m<.1){x=sin(P.a);z=cos(P.a);y=0}}v*=m>.05||SW.dash>0?max(.45,l>.05?k:1):0;
 const q=1-Math.exp(-dt*(SW.dash>0?9:v?3.4:1.9));SW.x+=(x*v-SW.x)*q;SW.y+=(y*v-SW.y)*q;SW.z+=(z*v-SW.z)*q;if(SW.up){SW.y+=SW.up;SW.up=0}
 /* currents carry him as well */
 const w=A.flow?.(P,dt),fx=w?w.x:0,fy=w?w.y:0,fz=w?w.z:0;SW.flow+=((w?1:0)-SW.flow)*min(1,dt*3);
 let mx=(SW.x+fx)*dt,my=(SW.y+fy)*dt,mz=(SW.z+fz)*dt;
 /* slide along whatever is in the way */
 for(let i=0;i<4;i++){const L=hypot(mx,my,mz);if(L<1e-4)break;const h=strike(P.x,P.y+1,P.z,mx/L,my/L,mz/L,L+.55);if(!h){P.x+=mx;P.y+=my;P.z+=mz;break}const go=max(0,h.d-.55)/L;P.x+=mx*go;P.y+=my*go;P.z+=mz*go;mx*=1-go;my*=1-go;mz*=1-go;const n=h.n,o=mx*n.x+my*n.y+mz*n.z;mx-=n.x*o;my-=n.y*o;mz-=n.z*o;const u=SW.x*n.x+SW.y*n.y+SW.z*n.z;if(u<0){SW.x-=n.x*u;SW.y-=n.y*u;SW.z-=n.z*u}}
 push(P,.42,.7,1.3);A.bound(P);const g=floorY(P.x,P.z,P.y);if(P.y<g+.15){P.y+=(g+.15-P.y)*min(1,dt*14);if(P.y<g-1)P.y=g;SW.y=max(SW.y,0)}if(P.y>A.ceil-3){P.y=A.ceil-3;SW.y=min(0,SW.y)}
 const vx=SW.x+fx*.5,vz=SW.z+fz*.5,vy=SW.y+fy*.5,h=hypot(vx,vz),V=hypot(h,vy);P.v=min(14,V*.55);P.vy=0;P.gr=P.swim=true;P.airT=0;
 if(ST.FPV&&!w)P.a+=atan2(sin(ST.yaw+3.14159-P.a),cos(ST.yaw+3.14159-P.a))*min(1,dt*14);else if(h>1.2)P.a+=atan2(sin(atan2(vx,vz)-P.a),cos(atan2(vx,vz)-P.a))*min(1,dt*5);ST.mdir=P.a;
 const t=V>1.5?asin(max(-1,min(1,vy/V)))*ss(1.5,6,V):0;SW.tilt+=(t-SW.tilt)*min(1,dt*5);return V};
/* tips the whole body about its hips. Called just after he has been put in his place */
export const tilt=(h,dt)=>{if(!P.sea){SW.tilt*=Math.exp(-dt*9);if(abs(SW.tilt)<.004){if(h.rotation.x){h.rotation.x=0;h.rotation.order='XYZ'}return}}h.rotation.order='YXZ';h.rotation.x=-SW.tilt;const r=1.05,c=cos(SW.tilt),o=sin(SW.tilt);h.position.y+=r*(1-c);h.position.x+=sin(P.a)*r*o;h.position.z+=cos(P.a)*r*o};
