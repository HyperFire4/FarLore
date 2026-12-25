/* What shines in the kingdom lights up what stands round it. All lamps, glowing trees, windows, canals and parasols are drawn once into one
   picture of the city from above. The shader reads it at every point, so a thousand lights cost no more than one.
   Red, green, blue: the light on the ground. Alpha: how high the ground lies there, so that it fades towards the roofs */
import * as T from 'three';
import {U} from '../world/ink.js';
import {max,min} from '../world/palette.js';
import {DOMES,H,inFloor,HALL,TERR,GATE} from './land.js';
import {LINES,FLOOR} from './rails.js';
import * as Q from './parts.js';
import {PARA} from './reef.js';
import {LIT} from './taken.js';

const N=1024,SPAN=1960,OFF=[0,-120];
export const drawLight=()=>{const L=new Float32Array(N*N*3),k=N/SPAN,c=new T.Color();
 const X=x=>(x-OFF[0]+SPAN/2)*k,Z=z=>(z-OFF[1]+SPAN/2)*k;
 const add=(x,z,r,col,s)=>{c.set(col);const a=X(x),b=Z(z),q=r*k;for(let j=max(0,Math.ceil(b-q));j<=min(N-1,b+q);j++)for(let i=max(0,Math.ceil(a-q));i<=min(N-1,a+q);i++){const f=1-((i-a)**2+(j-b)**2)/(q*q);if(f<=0)continue;const w=f*f*s,o=(j*N+i)*3;L[o]+=c.r*w;L[o+1]+=c.g*w;L[o+2]+=c.b*w}};
 const all=(v,r,col,s)=>{for(const l of[v].flat())for(const o of l?.list??[])add(o.x,o.z,r*(o.s||1),col,s)};
 all(Q.LAMP,12,'#4fe4ff',1.0);all(Q.BIGLAMP,25,'#4fe4ff',1.2);Q.TREE.forEach((t,i)=>all(t,19,['#ff7ac8','#ff9a48','#8f74ff'][i],1.05));
 all(Q.HOUSE,24,'#ffae52',.95);all(Q.SWIRL,24,'#ffb868',.75);all(Q.SPIRE,24,'#b58cff',.8);all(Q.CORALT,24,'#ff9ac0',.75);all(Q.PAV,17,'#ffc878',.9);all(Q.STALL,11,'#ffc070',.9);all(Q.FOUNT,17,'#5fe8ff',1);
 PARA.forEach((p,i)=>all(p,74,['#8a5cff','#ff62c4','#5f9dff'][i],.95));
 for(const l of LINES)for(const s of l.stops)for(let u=-20;u<=20;u+=8){const a=s.a+u/s.q,r=s.q-7;add(s.d.x+Math.sin(a)*r,s.d.z+Math.cos(a)*r,19,'#ffd48a',.55)}
 for(let z=HALL.z0;z<GATE.z;z+=16)for(const e of[-1,1])add(e*14,z,12,'#4fe4ff',.7);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;add(TERR.x+Math.sin(a)*56,TERR.z+Math.cos(a)*56,34,'#4fd8ff',.55)}
 add(0,GATE.z+14,60,'#8ff0ff',.8);for(const[x,z,r,col,s]of LIT)add(x,z,r,col,s);
 const D=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/k-SPAN/2+OFF[0],z=j/k-SPAN/2+OFF[1],o=j*N+i;let y=null;
  for(const d of DOMES){const u=x-d.x,v=z-d.z;if(u*u+v*v<(d.r+4)**2){y=d.y;if(!d.x&&!d.z&&u*u+v*v<5600){y=20;const w=1.5*(1-(u*u+v*v)/9000);L[o*3]=.25*w;L[o*3+1]=.9*w;L[o*3+2]=w;break}/* the canals shine on their banks */const e=d.canal(u,v),w=.62*Math.exp(-max(0,e)/4.2);if(e<40){L[o*3]+=.05*w;L[o*3+1]+=.72*w;L[o*3+2]+=w}break}}
  y??=L[o*3]+L[o*3+1]+L[o*3+2]>.01?H(x,z):0;const e=max(L[o*3],L[o*3+1],L[o*3+2],1e-4),m=1.15*(1-Math.exp(-e*.62))/e;
  /* many lights together do not add up without end. Stored as roots, so that weak light keeps its steps */for(let q=0;q<3;q++)D[o*4+q]=Math.sqrt(L[o*3+q]*m/2)*255;D[o*4+3]=max(0,min(255,(y+96)*2/1.27))}
 const t=new T.DataTexture(D,N,N,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;U.lm.value.dispose();U.lm.value=t;U.lmO.value.set(OFF[0]-SPAN/2,OFF[1]-SPAN/2,1/SPAN,1)};
