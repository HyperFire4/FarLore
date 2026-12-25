/* Sheets of light: the cold beam that falls into the barrow, the rainbow bridge of the gods and the shine over their fires. All are drawn as one thing */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {hypot,V} from '../world/palette.js';
import {S,U} from '../world/ink.js';
import {BARROW,GODS} from './land.js';
const p=[],u=[],c=[],ix=[];
/* one four-sided sheet. a, b: one edge from start to end, d, e: the other edge. kind 0: a beam that fades to its edges and its end, 1: the rainbow */
export const sheet=(a,b,d,e,col,kind=0,n=1,way=null)=>{const o=p.length/3,q=new T.Color(col);for(let i=0;i<=n;i++){const t=i/n;for(const[s,f,g]of[[0,a,b],[1,d,e]]){const v=(way?way(t,s):f.clone().lerp(g,t)).applyMatrix4(ST.base);p.push(v.x,v.y,v.z);u.push(s,t,kind);c.push(q.r,q.g,q.b)}if(i<n){const k=o+i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}};
let m;export const makeSheets=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('w',new T.Float32BufferAttribute(u,3));g.setAttribute('q',new T.Float32BufferAttribute(c,3));g.setIndex(ix);
 m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:U.time},vertexShader:'attribute vec3 w,q;varying vec3 u,k,o;void main(){u=w;k=q;o=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float t;varying vec3 u,k,o;void main(){vec3 c;if(u.z<.5){float e=1.-abs(u.x*2.-1.);vec3 n=normalize(cross(dFdx(o),dFdy(o)));e*=smoothstep(.03,.40,abs(dot(n,normalize(o-cameraPosition))));c=k*e*e*pow(1.-u.y,1.2)*(.85+.15*sin(o.x*2.+t*.7+o.y*3.));}
else{float h=u.x*6.,i=floor(h);vec3 r=i<1.?vec3(1.,.10,.08):i<2.?vec3(1.,.42,.03):i<3.?vec3(1.,.85,.08):i<4.?vec3(.10,.85,.25):i<5.?vec3(.08,.45,1.):vec3(.55,.16,.95);float l=fract(h);c=r*(.50+.22*sin(u.y*34.-t*2.6+i*1.7)+.55*step(.965,fract(u.y*9.-t*.22+i*.37)))*(.8+.35*step(.90,l));c+=vec3(.5)*(1.-smoothstep(.0,.02,min(u.x,1.-u.x)));}
gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`}));m.frustumCulled=false;m.renderOrder=6;S.add(m);p.length=u.length=c.length=ix.length=0};
export const moveSheets=()=>{m.visible=hypot(P.x-BARROW.x,P.z-BARROW.z)<90||hypot(P.x-GODS.x,P.z-GODS.z)<260};
