/* Comic flames in flat colours with a dark outline. The graphics card moves them */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST} from './state.js';
import {now,calm} from './palette.js';
import {S} from './ink.js';
import {M4} from './kit.js';

/* position.y runs up the flame. lk 0 is the body, 1 to 3 are licks that tear off the top, rise and burn out */
const FV=`uniform float t;uniform float ow;uniform vec2 res;attribute float ph,lk;varying vec3 n,v;varying float h,d;
void main(){vec3 p=position;h=p.y;float q=ph+t*7.;
 if(lk<.5){float a=atan(p.z,p.x),w=smoothstep(.05,1.,h),tw=h*1.1*sin(t*1.9+ph);
  p.xz*=1.+w*(.30*sin(a*3.+q*.6-h*7.)+.18*sin(a*2.-q*1.35+h*5.))+.09*sin(h*8.5-q*1.45);p.xz=mat2(cos(tw),sin(tw),-sin(tw),cos(tw))*p.xz;
  p.x+=h*h*(.36*sin(q*.55-h*3.1)+.15*sin(q*1.3-h*6.));p.z+=h*h*(.30*cos(q*.47-h*2.9)+.12*sin(q*1.1-h*5.));p.y*=1.+h*(.17*sin(q*.83)+.10*sin(q*2.1+ph*3.));}
 else{float c=fract(t*(.72+.14*lk)+ph*.7+lk*.37),s=smoothstep(0.,.16,c)*pow(1.-c,.8);p*=s;h=.52+.42*c+p.y;p.y+=.62+c*(1.0+.12*lk);p.x+=(.10+.16*c)*sin(ph*3.+lk*2.1+c*5.);p.z+=(.10+.16*c)*cos(ph*2.+lk*2.6+c*4.);}
 vec4 W=modelMatrix*instanceMatrix*vec4(p,1.);n=normalize(mat3(instanceMatrix)*normal);vec4 mv=viewMatrix*W;v=normalize(cameraPosition-W.xyz);d=-mv.z;gl_Position=projectionMatrix*mv;
 if(ow>0.){vec4 c=projectionMatrix*viewMatrix*vec4(n,0.);gl_Position.xy+=normalize(c.xy+1e-5)*ow*2./res*mix(min(gl_Position.w,30.),gl_Position.w,.15);}}`;
const FF=`uniform float t,near,far;uniform vec3 fog,ink;uniform float ow;varying vec3 n,v;varying float h,d;
void main(){float f=abs(dot(normalize(n),v));float k=f*1.04-h*.74-.08+.085*sin(h*12.-t*10.+n.x*2.6)+.045*sin(h*25.-t*17.+n.z*3.);vec3 c=k>.62?vec3(1.,.96,.55):k>.36?vec3(1.,.72,.07):k>.10?vec3(1.,.44,.02):k>-.12?vec3(1.,.24,.012):vec3(.84,.07,.015);if(ow>0.)c=ink;
 gl_FragColor=vec4(mix(c,fog,smoothstep(near,far,d)*.8),1.);\n#include <colorspace_fragment>\n}`;
export const fu={t:{value:0},near:{value:1},far:{value:2},fog:{value:now.low},ink:{value:new T.Color('#4a0f08')},res:{value:new T.Vector2(1,1)}};
export const fireM=new T.ShaderMaterial({uniforms:{...fu,ow:{value:0}},vertexShader:FV,fragmentShader:FF}),fireI=new T.ShaderMaterial({uniforms:{...fu,ow:{value:3}},vertexShader:FV,fragmentShader:FF,side:T.BackSide});
export const flameG=lo=>{const q=[[0,-.04],[.3,.02],[.46,.16],[.47,.32],[.38,.5],[.25,.68],[.12,.85],[0,1]],P=new T.SplineCurve(q.map(a=>new T.Vector2(...a))).getPoints(lo?7:11);P[0].x=P.at(-1).x=0;const G=new T.LatheGeometry(P,lo?8:12),L=[G];if(!lo)for(let i=0;i<3;i++){const a=i*2.1+.5;L.push(new T.LatheGeometry(P,8).applyMatrix4(M4(Math.sin(a)*.24,.04,Math.cos(a)*.24,[.52,.62-i*.07,.52],[Math.cos(a)*.34,0,-Math.sin(a)*.34])))}const o=[[0,-.24],[.10,-.17],[.13,-.06],[.09,.08],[.04,.18],[0,.27]].map(a=>new T.Vector2(...a));for(let i=1;i<=(lo?1:3);i++)L.push(new T.LatheGeometry(o,lo?5:7));let m=0;L.forEach((g,i)=>{const e=i>=L.length-(lo?1:3)?++m:0;g.setAttribute('lk',new T.Float32BufferAttribute(new Array(g.attributes.position.count).fill(e),1))});return mergeGeometries(L)};
export const fires=(list,holder=S)=>{const g=flameG(),n=list.length,ph=new Float32Array(n);list.forEach((_,i)=>ph[i]=(i*2.399)%6.28);g.setAttribute('ph',new T.InstancedBufferAttribute(ph,1));const a=new T.InstancedMesh(g,fireM,n),b=new T.InstancedMesh(g,fireI,n);list.forEach((f,i)=>a.setMatrixAt(i,M4(f.x,f.y,f.z,[f.s,f.h,f.s])));b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;holder.add(a,b);return a};

/* call it every frame where there are fires */
export const moveFire=()=>{fu.t.value=calm?1:ST.time;fu.near.value=now.near;fu.far.value=now.far;fu.res.value.set(innerWidth*ST.pr,innerHeight*ST.pr);fireI.uniforms.ow.value=3*ST.pr};
