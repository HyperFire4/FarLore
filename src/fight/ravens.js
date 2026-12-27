/* The ravens of the great attack: one small black bird, drawn many times, its wings beaten by the graphics card.
   Where they fly is a set of rings round a middle point, so that three hundred of them cost next to nothing */
import * as T from 'three';
import {PI,sin,cos,min,max,mix,ss,V,calm} from '../world/palette.js';
import {ST} from '../world/state.js';
import {cam} from '../world/ink.js';

export const MAX=260;
const geo=(()=>{const p=[],f=[],c=[],tri=(a,b,d,w=[0,0,0],k=0)=>{for(const[i,q]of[a,b,d].entries()){p.push(...q);f.push(w[i]);c.push(k)}};
  /* body from beak to tail, z forwards */
  const R=[[.62,.0,.0],[.40,.055,.02],[.26,.085,.03],[0,.12,0],[-.30,.075,0],[-.44,.05,.01]],ring=([z,r,y])=>[[0,y+r,z],[r,y,z],[0,y-r,z],[-r,y,z]];
  for(let i=0;i<R.length-1;i++){const a=ring(R[i]),b=ring(R[i+1]);for(let j=0;j<4;j++){const m=(j+1)%4;tri(a[j],b[j],b[m]);tri(a[j],b[m],a[m])}}
  tri([0,.02,-.40],[.17,.01,-.80],[-.17,.01,-.80]);tri([.17,.01,-.80],[0,.02,-.88],[-.17,.01,-.80]);
  /* wings: an inner and an outer part with three finger feathers. f says how far out, for the beat */
  for(const s of[1,-1]){const a=[s*.08,.04,.20],b=[s*.08,.03,-.24],d=[s*.55,.04,.27],e=[s*.52,.02,-.26],o=(x,z)=>[s*x,.03,z];tri(a,b,d,[.05,.05,.5]);tri(d,b,e,[.5,.05,.5]);
    tri(d,e,o(.82,.10),[.5,.5,.8]);tri(d,o(.82,.10),o(1.12,.02),[.5,.8,1.1]);tri(e,o(.98,-.22),o(.80,.08),[.5,1,.8]);tri(e,o(.78,-.36),o(.62,.0),[.5,.8,.6])}
  /* a small light for the eye on each side */
  for(const s of[1,-1])tri([s*.066,.07,.45],[s*.085,.05,.40],[s*.080,.085,.40],[0,0,0],1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('flap',new T.Float32BufferAttribute(f,1));g.setAttribute('eye',new T.Float32BufferAttribute(c,1));g.computeVertexNormals();return g})();
const pm=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{t:{value:0},rim:{value:0}},vertexShader:`attribute float flap,eye,ph;uniform float t;varying vec3 nn;varying float e;
void main(){vec3 p=position;float b=sin(t*(13.+3.*fract(ph*7.3))+ph*6.283),o=abs(flap);p.y+=o*(.75*b+.12)*o*.9+.0*o;p.x*=1.-.18*o*abs(b);float a=sign(p.x)*b*.9*step(.01,o);nn=normalize(mat3(instanceMatrix)*vec3(normal.x-a*normal.y,abs(normal.y),normal.z));e=eye;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);}`,
fragmentShader:`uniform float rim;varying vec3 nn;varying float e;void main(){vec3 c=mix(vec3(.002,.0025,.006),vec3(.022,.034,.10),rim*smoothstep(.6,.97,abs(nn.y))*.8+rim*.05);gl_FragColor=vec4(mix(c,vec3(.10,.90,.78),e),1.);
#include <colorspace_fragment>
}`});
const ph=new Float32Array(MAX);for(let i=0;i<MAX;i++)ph[i]=(i*.618)%1;geo.setAttribute('ph',new T.InstancedBufferAttribute(ph,1));
export const mesh=new T.InstancedMesh(geo,pm,MAX);mesh.frustumCulled=false;mesh.renderOrder=45;mesh.visible=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
/* k: 0 none, 1 all of them. The middle, how far out and how high the rings are, and out: 0 still in his cloak, 1 on their rings. tight: drawn together into a pillar */
export const FLOCK={k:0,c:V(0,0,0),from:V(0,0,0),r:7,h:6,out:0,tight:0,rim:1,fast:1,away:0};
const B=Array.from({length:MAX},(_,i)=>({a:i*2.399,h:(i*.618)%1,r:.35+.75*((i*.382)%1),w:(.9+.6*((i*.27)%1))*(i%9===0?-1:1),s:.32+.36*((i*.733)%1),d:(i*.445)%1,p:V(0,0,0),on:false}));
const M=new T.Matrix4(),p=V(0,0,0),d=V(0,0,0),x=V(0,0,0),y=V(0,0,0),up=V(0,1,0),sc=V(1,1,1);let turn=0;
export const moveRavens=dt=>{const F=FLOCK,n=F.k>.01?Math.round(MAX*F.k*(ST.dim?.6:1)*(calm?.4:1)):0;mesh.visible=n>0;if(!n){for(const b of B)b.on=false;return}
  mesh.count=n;pm.uniforms.t.value+=dt;pm.uniforms.rim.value=F.rim;turn+=dt*F.fast;
  for(let i=0;i<n;i++){const b=B[i],q=b.a+turn*b.w*mix(1.15,3,F.tight),o=ss(b.d*.55,b.d*.55+.45,F.out),r=mix(F.r*b.r,.7+1.3*b.h,F.tight)+F.away*26*(.5+b.d),h=mix(.7+F.h*b.h+sin(turn*1.7+b.a)*.7,b.h*F.h*2.1,F.tight)+F.away*16*b.h;
    p.set(F.c.x+cos(q)*r,F.c.y+h,F.c.z+sin(q)*r);if(o<1){d.copy(F.from);d.y+=1.6+b.h*1.5;p.lerp(d,1-o);const w=sin(o*PI)*1.6;p.x+=cos(b.a*3+o*7)*w;p.z+=sin(b.a*3+o*7)*w}
    if(!b.on){b.on=true;b.p.copy(p);b.f=V(cos(b.a),.2,sin(b.a))}d.copy(p).sub(b.p);b.p.copy(p);if(d.lengthSq()>1e-6)b.f.lerp(d.normalize(),min(1,dt*14)).normalize();
    x.crossVectors(up,b.f).normalize();y.crossVectors(b.f,x);/* they lie on their side in the curve */const k=.55*(b.w>0?1:-1);y.addScaledVector(x,-k).normalize();x.crossVectors(y,b.f).normalize();/* none of them so near that it covers the picture */const s=b.s*min(1,o*5+.05)*(1-F.away*.6)*max(.001,ss(1.6,5.5,p.distanceTo(cam.position)));M.makeBasis(x,y,b.f).scale(sc.setScalar(s)).setPosition(p);mesh.setMatrixAt(i,M)}
  mesh.instanceMatrix.needsUpdate=true};
