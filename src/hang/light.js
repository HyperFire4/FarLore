/* The light of all lamps, windows and flames on decks and walls, drawn once into a picture. The city has storeys, so the picture holds four maps:
   the streets, the high walks, the depths below the square, and the cavern. Red, green, blue: the light. Alpha: how high the deck lies there */
import * as T from 'three';
import {U} from '../world/ink.js';
import {max,min,hypot} from '../world/palette.js';
import {PLATS,WAYS,wayY,into,onPlat,HUB} from './land.js';
import {LIGHTS} from './kit.js';
const N=512,SPAN=448,X0=-144,Z0=-244;
/* which storey a height belongs to */
const level=y=>y>74?3:y>13?1:y<-15?2:0,BASE=[0,19,-28,HUB.floor];
export const drawLight=()=>{const k=N/SPAN,c=new T.Color(),W=new T.Color('#fff'),D=new Uint8Array(4*N*N*4);
 for(let m=0;m<4;m++){const Y=new Float32Array(N*N).fill(BASE[m]),L=new Float32Array(N*N*3),has=new Uint8Array(N*N);
  const mark=(x0,z0,x1,z1,f)=>{for(let j=max(0,Math.floor((z0-Z0)*k));j<=min(N-1,(z1-Z0)*k);j++)for(let i=max(0,Math.floor((x0-X0)*k));i<=min(N-1,(x1-X0)*k);i++){const y=f((i+.5)/k+X0,(j+.5)/k+Z0);if(y!==null&&level(y)===m){Y[j*N+i]=y;has[j*N+i]=1}}};
  for(const w of WAYS)mark(min(w.x0,w.x1)-4,min(w.z0,w.z1)-4,max(w.x0,w.x1)+4,max(w.z0,w.z1)+4,(x,z)=>{const a=x-w.x0,b=z-w.z0,t=(a*w.dx+b*w.dz)/w.L;return t>-.03&&t<1.03&&Math.abs(a*w.dz-b*w.dx)<w.w+2?wayY(w,max(0,min(1,t))):null});
  for(const p of PLATS){const r=p.r??hypot(p.hx,p.hz);mark(p.x-r-3,p.z-r-3,p.x+r+3,p.z+r+3,(x,z)=>onPlat({...p,in:undefined,well:undefined,core:undefined},x,z,2)?p.y:null)}
  for(const[x,y,z,r,col,s]of LIGHTS){const a=(x-X0)*k,b=(z-Z0)*k,q=r*k;if(a<0||b<0||a>=N||b>=N)continue;const g=Y[(b|0)*N+(a|0)];if(y-g>9||y<g-4||m===3!==y>74)continue;c.set(col);c.lerp(W,.1);for(let j=max(0,Math.ceil(b-q));j<=min(N-1,b+q);j++)for(let i=max(0,Math.ceil(a-q));i<=min(N-1,a+q);i++){const f=1-((i-a)**2+(j-b)**2)/(q*q);if(f<=0)continue;const w=f*f*s*.36,o=(j*N+i)*3;L[o]+=c.r*w;L[o+1]+=c.g*w;L[o+2]+=c.b*w}}
  const ox=m&1?N:0,oz=m&2?N:0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=j*N+i,d=((j+oz)*N*2+i+ox)*4,e=max(L[o*3],L[o*3+1],L[o*3+2],1e-4),v=1.15*(1-Math.exp(-e))/e;for(let q=0;q<3;q++)D[d+q]=Math.sqrt(min(1,L[o*3+q]*v/2))*255;D[d+3]=max(0,min(255,(Y[o]+62)/161.9*255))}}
 const t=new T.DataTexture(D,N*2,N*2,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;U.lm.value.dispose();U.lm.value=t;U.lmO.value.set(X0,Z0,1/SPAN,1)};
