/* Ravens that sit on railings, walls and graves. Come close and they fly up, circle, and settle again when nobody is near */
import {T,V,M4,PI,sin,cos,abs,min,max,hypot,rnd,rr,mix} from './kit.js';
import {S,U,cam,mat} from '../world/ink.js';
import {P} from '../world/state.js';
import {imesh} from '../world/kit.js';
import {figs} from './figs.js';
import {PERCH} from './bridges.js';
const NEAR=40,FAR=260,FLY=26,TAU=PI*2;let near,far,fly,L=[];
export const make=()=>{const g=n=>figs.creature(n);near=imesh(g('perch'),mat,70);far=imesh(g('perch~'),mat,260);near.castShadow=true;
 const w=g('flyer'),p=w.attributes.position,q=new Float32Array(p.count);for(let i=0;i<p.count;i++)q[i]=p.getX(i);
 /* wings beat on the processor's side is too dear: two poses are mixed by scaling the height of each bird's wings through its matrix */
 fly=imesh(w,mat,FLY);L=PERCH.map(([x,y,z,ry],i)=>({x,y,z,ry,s:rr(.032,.042),st:0,t:0,q:rnd()*TAU,m:new T.Matrix4(),X:x,Y:y,Z:z}));for(const b of L)M(b)};
const M=b=>b.m.copy(M4(b.x,b.y,b.z,[b.s,b.s,b.s],[0,b.ry,0]));
const e=new T.Euler(0,0,0,'YXZ'),qn=new T.Quaternion(),ps=V(),sc=V(),mm=new T.Matrix4();
let clock=0;
/* calm: when he only walks slowly they let him come nearer */
export const move=(dt,speed=0)=>{clock+=dt;let a=0,b=0,f=0;const cx=cam.position.x,cz=cam.position.z,cy=cam.position.y;
 for(const o of L){if(o.st===0){const d=hypot(o.x-P.x,o.z-P.z,(o.y-P.y)*1.2);if(d<(speed>5?6.5:speed>.4?3.4:1.6)&&f<FLY){o.st=1;o.t=0;const k=Math.atan2(o.x-P.x,o.z-P.z)+rr(-.5,.5);o.a=k;o.X=o.x;o.Y=o.y;o.Z=o.z;o.r=rr(9,17);o.h=rr(7,15);o.w=rnd()<.5?-1:1;/* the others beside him go too, one after the other */for(const n of L)if(n.st===0&&n!==o&&hypot(n.x-o.x,n.z-o.z,n.y-o.y)<4.5&&!n.go)n.go=rr(.12,.7)}
   if(o.go){o.go-=dt;if(o.go<=0&&f<FLY){o.go=0;o.st=1;o.t=0;o.a=Math.atan2(o.x-P.x,o.z-P.z)+rr(-.6,.6);o.r=rr(9,17);o.h=rr(7,15);o.w=rnd()<.5?-1:1}}
   if(o.st===0){const c=hypot(o.x-cx,o.y-cy,o.z-cz);if(c<NEAR&&a<70){/* they look about */if(rnd()<dt*.12)o.look=rr(-.9,.9);if(o.look){const t=o.look;o.ry+=t*min(1,dt*6);o.look=abs(t)<.02?0:t*(1-min(1,dt*6));M(o)}near.setMatrixAt(a++,o.m)}else if(c<FAR&&b<260)far.setMatrixAt(b++,o.m);continue}}
  /* in the air: up and away, a wide ring over the place, back to the seat when he has gone */
  if(f>=FLY)continue;o.t+=dt;const T0=1.6;let x,y,z,h;const u=min(1,o.t/T0),A=o.a+o.w*max(0,o.t-T0)*.62,k=u*u*(3-2*u);if(o.st===1){const R=o.r*k;x=o.x+sin(A)*R;z=o.z+cos(A)*R;y=o.y+o.h*k+sin(o.t*.8+o.q)*1.1*u;h=u<1?o.a:A+o.w*PI/2;if(o.t>11&&hypot(o.x-P.x,o.z-P.z)>9&&rnd()<dt*.6){o.st=2;o.t=0;o.X=x;o.Y=y;o.Z=z}else if(o.t>11&&hypot(o.x-cx,o.z-cz)>150){o.st=0;continue}}
  else{const v=min(1,o.t/3.2),c=v*v*(3-2*v);x=mix(o.X,o.x,c);z=mix(o.Z,o.z,c);y=mix(o.Y,o.y,c)-sin(c*PI)*1.2+(1-v)*0;h=Math.atan2(o.x-o.X,o.z-o.Z);if(v>=1){o.st=0;continue}if(hypot(o.x-P.x,o.z-P.z)<4){o.st=1;o.t=T0;o.a=Math.atan2(x-o.x,z-o.z);o.r=max(2,hypot(x-o.x,z-o.z));o.h=max(3,y-o.y)}}
  o.H=o.H===undefined?h:o.H+Math.atan2(sin(h-o.H),cos(h-o.H))*min(1,dt*5);const beat=sin(clock*17+o.q),glide=o.st===1&&o.t>3&&sin(o.t*.9+o.q)>.35?.12:1;e.set(o.st===1&&u<1?-.5*(1-u):o.st===2?.18:0,o.H,o.st===1&&u>=1?-o.w*.35:0);qn.setFromEuler(e);sc.set(o.s*1.05*(1-.10*abs(beat)*glide),o.s*(.35+1.5*beat*glide+(glide<1?.5:0)),o.s*1.05);if(abs(sc.y)<o.s*.12)sc.y=o.s*.12;ps.set(x,y+.05*beat,z);fly.setMatrixAt(f++,mm.compose(ps,qn,sc))}
 near.count=a;far.count=b;fly.count=f;for(const m of[near,far,fly])m.instanceMatrix.needsUpdate=true};
