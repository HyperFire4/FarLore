/* The light of all lamps, windows and flames on the streets, drawn once into a picture of the city from above. The paint reads it at every point,
   so two thousand lights cost no more than one. Red, green, blue: the light. Alpha: how high the ground or the bridge lies there */
import * as T from 'three';
import {U} from '../world/ink.js';
import {max,min} from '../world/palette.js';
import {H,deck,caveAt} from './land.js';
import {LIGHTS} from './town.js';
const N=1024,SPAN=1100,OX=-20,OZ=-150;
export const drawLight=()=>{const L=new Float32Array(N*N*3),k=N/SPAN,c=new T.Color(),W=new T.Color('#fff'),X=x=>(x-OX+SPAN/2)*k,Z=z=>(z-OZ+SPAN/2)*k;
 for(const[x,y,z,r,col,s]of LIGHTS){const g=deck(x,z)??H(x,z);if(y-g>9||y<g-3)continue;c.set(col);c.lerp(W,.13);const a=X(x),b=Z(z),q=r*k;for(let j=max(0,Math.ceil(b-q));j<=min(N-1,b+q);j++)for(let i=max(0,Math.ceil(a-q));i<=min(N-1,a+q);i++){const f=1-((i-a)**2+(j-b)**2)/(q*q);if(f<=0)continue;const w=f*f*s*.34,o=(j*N+i)*3;L[o]+=c.r*w;L[o+1]+=c.g*w;L[o+2]+=c.b*w}}
 const D=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/k-SPAN/2+OX,z=j/k-SPAN/2+OZ,o=j*N+i,e=max(L[o*3],L[o*3+1],L[o*3+2],1e-4),m=1.15*(1-Math.exp(-e*1.0))/e,y=deck(x,z)??H(x,z);for(let q=0;q<3;q++)D[o*4+q]=Math.sqrt(min(1,L[o*3+q]*m/2))*255;D[o*4+3]=max(0,min(255,(y+96)*2/1.27))}
 const t=new T.DataTexture(D,N,N,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;U.lm.value.dispose();U.lm.value=t;U.lmO.value.set(OX-SPAN/2,OZ-SPAN/2,1/SPAN,1)};
