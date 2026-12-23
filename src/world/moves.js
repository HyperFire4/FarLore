/* Special moves: holding on to an edge from the water, climbing out, and sitting down */
import {ST,P} from './state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from './palette.js';
import {push,cast} from './collide.js';

const G=24,clear=(x,y,z,h)=>cast(x,y+.25,z,0,1,0,h)===Infinity,free=(x,y,z)=>{const p={x,z,y};return push(p,.28)<.06};
let floorY=null,ground=null,wait=0;
export const useFloor=(f,g)=>{floorY=f;ground=g};

/* in the water, swimming against a bank or a wall: is there a top within reach to hold on to? */
export const findEdge=(f,g)=>{floorY=f;ground=g;if(P.edge||P.climb||wait>0)return;const a=ST.mdir,dx=sin(a),dz=cos(a),W=P.y+1.1;
  const top=(x,z,h)=>f(x,z,P.y,h);
  for(let r=.3;r<1.5;r+=.07){const x=P.x+dx*r,z=P.z+dz*r;for(const h of[1.6,2.2,2.75]){const T=top(x,z,h);if(T<W+.2||T>W+1.55)continue;
    /* which way the edge runs, so that he hangs square to it */
    const at=o=>{for(let q=r-.45;q<r+.5;q+=.05)if(abs(top(P.x+dx*q-dz*o,P.z+dz*q+dx*o,h)-T)<.25)return q;return null},l=at(-.3),k=at(.3),turn=l===null||k===null?0:max(-.7,min(.7,atan2(k-l,.6))),A=a+turn,nx=sin(A),nz=cos(A);
    const e=at(0)??r,X=P.x+dx*e,Z=P.z+dz*e,sx=X+nx*.5,sz=Z+nz*.5,T2=f(sx,sz,T,.45);if(abs(T2-T)>.4||T2<W+.15||!clear(sx,T2,sz,1.6)||!free(sx,T2,sz))continue;
    P.edge={x:X,z:Z,nx,nz,top:T,to:T2,a:A,t:0,hold:0,y:max(W-.15,min(W+.45,T-.18))-1.05,W};P.v=0;P.vy=0;P.gr=true;return}}};
export const letGo=jump=>{if(P.climb)return true;if(P.edge){if(jump)climb();return true}if(P.sit){stand();return true}return false};
const climb=()=>{const e=P.edge;P.edge=null;P.climb={...e,u:0,x0:P.x,y0:P.y,z0:P.z}};

/* sitting: look around for something at seat height with free space in front of it */
const SEAT=.545;
export const sit=()=>{if(P.sit){stand();return true}if(!P.gr||P.swim||P.edge||P.climb||!floorY)return false;let best=null;
  const scan=(x0,z0,a)=>{const dx=sin(a),dz=cos(a);let last=P.y;for(let r=.1;r<1.9;r+=.06){const h=floorY(x0+dx*r,z0+dz*r,P.y,1);if(h-last>.24){const H=h-P.y;return H>.3&&H<.82?[r,h]:null}if(abs(h-last)>.24)return null;last=h}return null};
  for(let i=0;i<16;i++){const a=P.a+(i%2?1:-1)*Math.ceil(i/2)*PI/8,q=scan(P.x,P.z,a);if(!q)continue;const cost=q[0]+Math.ceil(i/2)*.12;if(best&&cost>=best.cost)continue;
    const dx=sin(a),dz=cos(a),s1=scan(P.x-dz*.22,P.z+dx*.22,a),s2=scan(P.x+dz*.22,P.z-dx*.22,a);let A=a;if(s1&&s2)A+=max(-.8,min(.8,atan2(s1[0]-s2[0],.44)));
    const nx=sin(A),nz=cos(A),ex=P.x+dx*q[0],ez=P.z+dz*q[0],x=ex+nx*.16,z=ez+nz*.16,h=floorY(x,z,P.y,1);if(abs(h-q[1])>.08||!clear(x,h,z,1.1))continue;
    if(abs(floorY(ex-nx*.42,ez-nz*.42,P.y,.5)-P.y)>.3)continue;
    best={cost,x,z,y:h-SEAT,a:A+PI,fx:ex-nx*.42,fz:ez-nz*.42,fy:P.y,seat:h}}
  if(!best)return false;P.sit={...best,t:0,x0:P.x,y0:P.y,z0:P.z};P.v=0;P.vy=0;return true};
const stand=()=>{const s=P.sit;P.sit=null;P.out={t:0,x0:P.x,y0:P.y,z0:P.z,x:s.fx,z:s.fz,y:s.fy}};

const turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k,ease=t=>t*t*(3-2*t);
/* true while one of these moves is in charge of the body */
export const special=(dt,mx,mz,m)=>{wait-=dt;
  if(P.out){const o=P.out;o.t+=dt/.34;const k=ease(min(1,o.t));P.x=mix(o.x0,o.x,k);P.z=mix(o.z0,o.z,k);P.y=mix(o.y0,o.y,k);P.gr=true;P.v=0;if(o.t>=1)P.out=null;return true}
  if(P.sit){const s=P.sit;s.t+=dt/.5;const k=ease(min(1,s.t));P.x=mix(s.x0,s.x,k);P.z=mix(s.z0,s.z,k);P.y=mix(s.y0,s.y,k);P.a=turn(P.a,s.a,min(1,dt*9));P.gr=true;P.v=0;P.vy=0;P.swim=false;if(m>.3&&s.t>1.2)stand();return true}
  if(P.edge){const e=P.edge,k=1-Math.exp(-dt*7),bob=sin(ST.time*2)*.03;e.t+=dt;P.x+=(e.x-e.nx*.44-P.x)*k;P.z+=(e.z-e.nz*.44-P.z)*k;P.y+=(e.y+bob-P.y)*k;P.a=turn(P.a,e.a,min(1,dt*8));P.v=0;P.vy=0;P.gr=true;P.swim=true;
    const d=m>.05?(mx*e.nx+mz*e.nz)/m:0;if(d<-.3&&e.t>.3){P.edge=null;wait=.7;P.v=0}else{e.hold=d>.4?e.hold+dt:0;if(e.t>.75&&e.hold>.3)climb()}return true}
  if(P.climb){const c=P.climb;c.u=min(1,c.u+dt/.8);const u=c.u;P.y=mix(c.y0,c.to,ease(min(1,u/.62)));const k=ease(max(0,min(1,(u-.3)/.55)));P.x=mix(c.x0,c.x+c.nx*.42,k);P.z=mix(c.z0,c.z+c.nz*.42,k);P.a=turn(P.a,c.a,min(1,dt*10));P.gr=true;P.swim=u<.3;P.v=0;P.vy=0;if(u>=1)P.climb=null;return true}
  return false};
