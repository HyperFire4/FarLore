/* Little comic puffs of dust: under a sprinting foot and around a landing */
import * as T from 'three';
import {cos,sin,min,max,calm,now} from './palette.js';
import {S,inkM} from './ink.js';
import {M4,ns} from './kit.js';

const N=28,g=new T.IcosahedronGeometry(1,1),m=new T.MeshBasicMaterial({color:'#fff'}),L=Array.from({length:N},()=>({t:9,d:1}));
export const dust=new T.Group();const a=new T.InstancedMesh(g,m,N),b=new T.InstancedMesh(ns(g),inkM,N);b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;dust.add(a,b);dust.visible=false;S.add(dust);
let at=0,live=0;const mm=M4(0,0,0,[0,0,0]);
export const puff=(x,y,z,vx,vy,vz,s,d=.45)=>{if(calm)return;Object.assign(L[at++%N],{x,y,z,vx,vy,vz,s,d,t:0});live=1};
/* a ring of dust. k: how hard the landing was, 0 to 1. dx, dz: which way he was moving */
export const ring=(x,y,z,k,dx=0,dz=0)=>{const n=5+Math.round(k*5);for(let i=0;i<n;i++){const q=i/n*6.283+.4,c=cos(q),s=sin(q),v=1.5+k*1.7;puff(x+c*.22,y+.05,z+s*.22,c*v+dx*.25,.35+k*.5,s*v+dz*.25,(.10+k*.10)*(i%2?1:.75),.4+k*.2)}};
export const moveDust=dt=>{if(!live)return;live=0;for(let i=0;i<N;i++){const p=L[i];p.t+=dt;const k=p.t/p.d;if(k>=1){a.setMatrixAt(i,mm.makeScale(0,0,0));continue}live=1;const e=Math.exp(-dt*5);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=e;p.vz*=e;const r=p.s*min(1,.35+k*3)*(1-max(0,k-.35)/.65);a.setMatrixAt(i,mm.makeScale(r,r*.8,r).setPosition(p.x,p.y,p.z))}a.instanceMatrix.needsUpdate=true;m.color.copy(now.low).lerp(now.ground,.32);dust.visible=!!live};
