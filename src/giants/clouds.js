/* A belt of cloud a thousand metres up, about the great tower, and heaps that drift along the second wall. They dissolve where one flies into them */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,rnd,rr,now,mix,hypot} from '../world/palette.js';
import {S,U} from '../world/ink.js';
import {M4} from '../world/kit.js';
import {TOWER,oring} from './land.js';

export const makeClouds=()=>{const it=[],heap=(x,y,z,s,n,flat=.5,wide=1.5)=>{/* a flat foot of broad billows, smaller ones piled on top */for(let i=0;i<n;i++){const t=(i/n)**1.5,a=i*2.4+rr(-.5,.5),r=s*(1-t)**.8*rr(.45,.95),q=s*mix(.50,.26,t)*rr(.8,1.2);it.push([x+cos(a)*r*wide,y+t*s*flat*1.6,z+sin(a)*r*wide,q*1.15,q*.8,q*1.15])}};
 /* round the tower: dense near it, thinner further out */
 for(let i=0;i<22;i++){const a=i/30*2*PI+rr(-.1,.1),r=rr(350,500);heap(TOWER.x+sin(a)*r,rr(1090,1210),TOWER.z+cos(a)*r,rr(90,150),13)}
 for(let i=0;i<30;i++){const a=rnd()*2*PI,r=rr(620,1700);heap(TOWER.x+sin(a)*r,rr(1050,1190),TOWER.z+cos(a)*r,rr(130,240),12,.34)}
 for(let i=0;i<40;i++){const a=rnd()*2*PI,r=rr(1800,6200),x=TOWER.x+sin(a)*r,z=TOWER.z+cos(a)*r;if(hypot(x,z-1500)<900)continue;heap(x,rr(1080,1260),z,rr(170,360),9,.3,1.8)}
 /* against the second wall */
 for(const[a,y,s]of[[-.55,330,120],[-.68,410,90],[-.95,300,130],[.5,360,110],[.8,300,140],[1.2,380,120],[1.7,330,130],[2.3,400,140],[2.7,340,120],[-1.4,350,130],[-1.9,310,140],[-2.4,390,120],[-2.8,320,130]])for(let k=0;k<2;k++){const p=oring(a+k*.05,-rr(90,170));heap(p.x,y+k*rr(-40,60),p.z,s*rr(.6,.9),12,.36,1.6)}
 const g=new T.IcosahedronGeometry(1,2),m=new T.ShaderMaterial({uniforms:{a:{value:now.ca},b:{value:now.cb},h:{value:now.low},t:U.time},vertexShader:'uniform float t;varying vec3 n;varying float d,y,s;void main(){vec4 q=instanceMatrix*vec4(position,1.);vec3 o=instanceMatrix[3].xyz;q.x+=sin(t*.011+o.z*.002)*60.;q.z+=cos(t*.009+o.x*.002)*40.;n=normalize(mat3(instanceMatrix)*(normal));y=position.y;s=instanceMatrix[0].x;vec4 v=viewMatrix*q;d=length(v.xyz);gl_Position=projectionMatrix*v;}',
  fragmentShader:'uniform vec3 a,b,h;varying vec3 n;varying float d,y,s;void main(){vec2 e=mod(floor(gl_FragCoord.xy),4.);float k=mod(e.x*5.+e.y*7.+e.x*e.y*3.,16.)/16.;if(smoothstep(24.,170.,d)<k+.04)discard;float l=dot(normalize(n),normalize(vec3(-.42,.82,.34)));vec3 c=l>.02?a:mix(b,h,.35);c=mix(c,a,.35*step(.6,l));c=mix(c,h,.18+.62*smoothstep(900.,8500.,d));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
 const I=new T.InstancedMesh(g,m,it.length);it.forEach((q,i)=>I.setMatrixAt(i,M4(q[0],q[1],q[2],[q[3],q[4],q[5]])));I.frustumCulled=false;S.add(I);console.debug('clouds',it.length)};
