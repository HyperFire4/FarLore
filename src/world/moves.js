/* Special moves: holding on to an edge from the water, climbing out, sitting, turning on the spot at a run, and rolling out of a fall.
   While one of them runs, P.act names the clip and its frame, and the body is carried along exactly as in the clip, so hands and feet stay put */
import {ST,P} from './state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from './palette.js';
import {push,cast} from './collide.js';
import {hips,clipLen,clipYaw,hipHeight} from './animation.js';
import {HS} from './hero.js';

const clear=(x,y,z,h)=>cast(x,y+.25,z,0,1,0,h)===Infinity,free=(x,y,z)=>{const p={x,z,y};return push(p,.28)<.06};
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
export const letGo=jump=>{if(P.climb||P.roll)return true;if(P.edge){if(jump)climb();return true}if(P.sit){stand();return true}return false};
/* pulling himself up. In the clip the top of the wall is 170 high and its edge is 30 in front */
const climb=()=>{const e=P.edge,y0=(e.top-P.y)/HS-hipHeight();let f=0;while(f<14&&170-hips('climb',f)[1]>y0)f+=.25;P.edge=null;
  P.climb={...e,ox:e.x-e.nx*30*HS,oy:e.top-170*HS,oz:e.z-e.nz*30*HS,x0:P.x,y0:P.y,z0:P.z,f0:f};P.act={n:'climb',f,hl:.1,leg:0,y:(P.y-e.top)/HS+170,z:0}};

/* sitting: look around for something at seat height with free space in front of it */
const SEAT=.498,BACK=.483;
export const sit=()=>{if(P.sit){stand();return true}if(!P.gr||P.swim||P.edge||P.act||!floorY)return false;let best=null;
  const scan=(x0,z0,a)=>{const dx=sin(a),dz=cos(a);let last=P.y;for(let r=.1;r<1.9;r+=.06){const h=floorY(x0+dx*r,z0+dz*r,P.y,1);if(h-last>.24){const H=h-P.y;return H>.3&&H<.82?[r,h]:null}if(abs(h-last)>.24)return null;last=h}return null};
  for(let i=0;i<16;i++){const a=P.a+(i%2?1:-1)*Math.ceil(i/2)*PI/8,q=scan(P.x,P.z,a);if(!q)continue;const cost=q[0]+Math.ceil(i/2)*.12;if(best&&cost>=best.cost)continue;
    const dx=sin(a),dz=cos(a),s1=scan(P.x-dz*.22,P.z+dx*.22,a),s2=scan(P.x+dz*.22,P.z-dx*.22,a);let A=a;if(s1&&s2)A+=max(-.8,min(.8,atan2(s1[0]-s2[0],.44)));
    const nx=sin(A),nz=cos(A),fr=BACK-.16,ex=P.x+dx*q[0],ez=P.z+dz*q[0],x=ex+nx*.16,z=ez+nz*.16,h=floorY(x,z,P.y,1);if(abs(h-q[1])>.08||!clear(x,h,z,1.1))continue;
    if(abs(floorY(ex-nx*fr,ez-nz*fr,P.y,.5)-P.y)>.3||!free(ex-nx*fr,P.y,ez-nz*fr))continue;
    best={cost,x,z,y:h-SEAT,a:A+PI,fx:ex-nx*fr,fz:ez-nz*fr,fy:floorY(ex-nx*fr,ez-nz*fr,P.y,.5),seat:h}}
  if(!best)return false;P.sit={...best,step:'go',t:0,x0:P.x,y0:P.y,z0:P.z,a0:P.a,len:max(.25,hypot(best.fx-P.x,best.fz-P.z)/1.7,abs(atan2(sin(best.a-P.a),cos(best.a-P.a)))/6)};P.vy=0;return true};
const stand=()=>{const s=P.sit;if(s.step==='on'||s.step==='down'&&P.act.f>40){s.step='up';P.act={n:'situp',f:14,hl:.14,leg:1,z:0,y:0}}else if(s.step==='go')P.sit=null};

/* a sharp turn while running: plant a foot, swing round, push off */
export const pivot=d=>{const m=d>0?1:0;P.turn={a0:P.a,d,m,f:0,v:P.v};P.act={n:'turn',m,f:0,hl:.07,leg:.6,z:0,y:0}};
/* out of a high fall and into a roll, when he is moving */
export const rollOut=()=>{P.roll={a:P.a};P.act={n:'roll',f:1.5,hl:.07,leg:0,z:0,y:0}};
/* these two still use the ordinary walking code. They only say where to go and how fast */
export const steer=(dt,m)=>{const t=P.turn;if(t){const k=t.v/5.6,f1=min(clipLen('turn')-1,t.f+dt*38),h0=hips('turn',t.f),h1=hips('turn',f1),q=min(1,abs(clipYaw('turn',f1))/3.09);t.f=f1;P.act.f=f1;P.act.z=h1[2];P.act.x=t.m?-h1[0]:h1[0];P.a=t.a0+t.d*q;const dx=(h1[0]-h0[0])*(t.m?-1:1),dz=h1[2]-h0[2];P.v=hypot(dx,dz)*HS/max(dt,.001)*k;ST.mdir=t.a0+atan2(dx,dz)+(dz<0?t.d-(t.m?PI:-PI):0);
    if(f1>=clipLen('turn')-1.01){P.turn=null;P.act=null;P.a=t.a0+t.d;ST.mdir=P.a;P.v=t.v*.85}return true}
  const r=P.roll;if(r){const f0=P.act.f,f1=f0+dt*39,z0=hips('roll',f0)[2],z1=hips('roll',f1)[2];P.act.f=f1;P.act.z=z1;P.v=max(0,(z1-z0)*HS/dt);ST.mdir=P.a;if(f1>=clipLen('roll')-2||f1>37&&m>.05){P.roll=null;P.act=null}return true}
  return false};

const turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k,ease=t=>t*t*(3-2*t);
/* true while one of these moves is in charge of the body */
export const special=(dt,mx,mz,m)=>{wait-=dt;
  if(P.sit){const s=P.sit,fx=sin(s.a),fz=cos(s.a);s.t+=dt;P.gr=true;P.vy=0;P.swim=false;
    if(s.step==='go'){const k=ease(min(1,s.t/s.len)),x=P.x,z=P.z;P.x=mix(s.x0,s.fx,k);P.z=mix(s.z0,s.fz,k);P.y=mix(s.y0,s.fy,k);P.a=turn(s.a0,s.a,k);P.v=hypot(P.x-x,P.z-z)/max(dt,.001);ST.mdir=atan2(P.x-x,P.z-z);if(s.t>=s.len){s.step='down';P.v=0;P.act={n:'sitdown',f:3,hl:.12,leg:1,z:0,y:0}}return true}
    P.v=0;P.a=s.a;const A=P.act,place=(z,k)=>{A.z=z;P.x=s.fx+fx*z*HS;P.z=s.fz+fz*z*HS;P.y=mix(s.fy,s.y,k)};
    if(s.step==='down'){A.f+=dt*36;const h=hips('sitdown',A.f);place(h[2],ss(100,59,h[1]));if(A.f>=clipLen('sitdown')-14){s.step='on';s.z=h[2];P.act={n:'sitting',f:0,hl:.2,leg:1,loop:1,z:0,y:0}}}
    else if(s.step==='on'){A.f+=dt*10;const h=hips('sitting',A.f%clipLen('sitting'));P.x=s.fx+fx*s.z*HS;P.z=s.fz+fz*s.z*HS;P.y=s.y;A.z=h[2];if(m<.1)s.wait=false;if(m>.3&&!s.wait)stand()}
    else{A.f+=dt*38;const h=hips('situp',A.f);A.z=h[2];const z=s.z+(h[2]-3);P.x=s.fx+fx*z*HS;P.z=s.fz+fz*z*HS;P.y=mix(s.fy,s.y,ss(100,59,h[1]));if(A.f>=clipLen('situp')-3||A.f>43&&m>.3){P.y=s.fy;P.sit=null;P.act=null}}
    return true}
  if(P.edge){const e=P.edge,k=1-Math.exp(-dt*7),bob=sin(ST.time*2)*.03;e.t+=dt;P.x+=(e.x-e.nx*.44-P.x)*k;P.z+=(e.z-e.nz*.44-P.z)*k;P.y+=(e.y+bob-P.y)*k;P.a=turn(P.a,e.a,min(1,dt*8));P.v=0;P.vy=0;P.gr=true;P.swim=true;
    const d=m>.05?(mx*e.nx+mz*e.nz)/m:0;if(d<-.3&&e.t>.3){P.edge=null;wait=.7;P.v=0}else{e.hold=d>.4?e.hold+dt:0;if(e.t>.75&&e.hold>.3)climb()}return true}
  if(P.climb){const c=P.climb,A=P.act;A.f+=dt*29;const u=min(1,(A.f-c.f0)/(clipLen('climb')-1.5-c.f0)),k=ease(u),q=ease(max(0,min(1,(u-.35)/.65)));P.y=mix(c.y0,c.to,k);P.x=mix(c.x0,c.x+c.nx*.32,q);P.z=mix(c.z0,c.z+c.nz*.32,q);P.a=turn(P.a,c.a,min(1,dt*12));A.y=(P.y-c.oy)/HS;A.z=((P.x-c.ox)*c.nx+(P.z-c.oz)*c.nz)/HS;P.gr=true;P.swim=u<.3;P.v=0;P.vy=0;if(u>=1){P.y=c.to;P.climb=null;P.act=null}return true}
  return false};
