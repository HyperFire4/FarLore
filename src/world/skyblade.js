/* The Sky Blade: Vayren cuts the air, and stands on the cut. A long glowing crescent of wind, sharp in front, its horns swept back,
   and behind it ribbons of air that remember where he flew. Two draw calls, and none while he is on his feet */
import * as T from 'three';
import {ST,P} from './state.js';
import {PI,sin,cos,min,max,hypot,mix,ss,V,calm} from './palette.js';
import {cam} from './ink.js';

export const BLADE={k:0,t:0};
const NU=44,NW=8,RIB=6,RN=26;
/* front edge and back edge of the crescent at u from -1 to 1, seen from above in metres, z forward */
const edge=(u,o)=>{const q=u*1.32;return o.set(sin(q)*2.35,.20*u*u-.02,.95+(cos(q)-1)*2.05)},deep=u=>1.72*(1-u*u)**.72+.02;
/* where the ribbons begin: at both tips, and along the back */
const FROM=[-1,1,-.62,.62,-.22,.25].map(u=>{const p=edge(u,V(0,0,0));p.z-=deep(u)*.92;return p}),WIDE=[.10,.10,.06,.06,.04,.04];
const crescent=()=>{const p=[],w=[],ix=[],e=V(0,0,0);for(let i=0;i<=NU;i++){const u=i/NU*2-1;edge(u,e);const d=deep(u);for(let j=0;j<=NW;j++){const v=j/NW;p.push(e.x*(1-.10*v),e.y+.05*sin(v*PI)*(1-u*u),e.z-d*v);w.push(u,v);if(i<NU&&j<NW){const a=i*(NW+1)+j;ix.push(a,a+NW+1,a+1,a+1,a+NW+1,a+NW+2)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('w',new T.Float32BufferAttribute(w,2));g.setIndex(ix);return g};
const UN={t:{value:0},k:{value:0},fast:{value:0}};
const bladeM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:UN,
 vertexShader:'attribute vec2 w;varying vec2 u;varying float d;uniform float k;void main(){u=w;vec4 p=modelViewMatrix*vec4(position*vec3(mix(.15,1.,k),1.,1.),1.);d=-p.z;gl_Position=projectionMatrix*p;}',
 fragmentShader:`varying vec2 u;varying float d;uniform float t,k,fast;
 float h(float n){return fract(sin(n*127.1)*43758.5453);}
 void main(){float a=abs(u.x),v=u.y,px=min(.5,fwidth(v)*1.3);
  /* streaks of wind that run from the edge backwards, broken like strokes of a dry brush */
  float s=u.x*13.,i=floor(s),f=abs(fract(s)-.5)*2.,q=h(i),r=fract(v*.8-t*(1.5+q+fast)+q*7.),st=step(f,.75*(1.-r))*step(.22,q);
  vec3 c=mix(vec3(.16,.74,1.),vec3(.03,.30,.66),smoothstep(.10,.95,v));c=mix(c,vec3(.82,.98,1.),st*(.9-.45*v));
  /* white core along the edge, and a line of ink round it all */
  c=mix(c,vec3(1.),smoothstep(.26,.10,v+.05*sin(u.x*21.+t*9.)));float ink=min(.12,max(.034,px*1.4));c=mix(c,vec3(.03,.13,.24),max(step(v,ink),smoothstep(.988,.992,a)));
  /* the back frays out into the air */
  float fray=.80+.17*sin(u.x*17.+t*5.)*sin(u.x*7.-t*3.1);if(v>fray)discard;c=mix(c,vec3(.03,.13,.24),smoothstep(fray-.05-px,fray-.05,v));
  gl_FragColor=vec4(c,mix(1.,.84,v)*min(1.,k*1.5));
  #include <colorspace_fragment>
 }`});
/* the ribbons: flat strips that face the eye, with ink at both rims */
const QN=RIB*(RN-1),pos=new Float32Array(QN*12),uv=new Float32Array(QN*12),g=new T.BufferGeometry(),pa=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage),ua=new T.BufferAttribute(uv,3).setUsage(T.DynamicDrawUsage);
{const ix=[];for(let i=0;i<QN;i++){const a=i*4;ix.push(a,a+1,a+2,a+2,a+1,a+3)}g.setIndex(ix);g.setAttribute('position',pa);g.setAttribute('w',ua)}
export const ribbons=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:'attribute vec3 w;varying vec3 u;void main(){u=w;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 u;void main(){float e=abs(u.x),p=fwidth(u.x);vec3 c=mix(vec3(1.),vec3(.30,.84,1.),smoothstep(0.,.45,u.y));c=mix(c,vec3(.05,.26,.42),smoothstep(.72-p,.72,e)*.85);gl_FragColor=vec4(c,u.z);
  #include <colorspace_fragment>
 }`}));
ribbons.frustumCulled=false;ribbons.visible=false;ribbons.renderOrder=5;
const TR=FROM.map(()=>Array.from({length:RN},()=>({p:V(0,0,0),s:0})));let acc=0,live=false;const was=V(0,0,0),a=V(0,0,0),e=V(0,0,0),v=V(0,0,0),l=V(0,0,0),r=V(0,0,0);
export const makeBlade=()=>{const m=new T.Mesh(crescent(),bladeM());m.frustumCulled=false;m.renderOrder=5;const G=new T.Group();G.add(m);G.visible=false;return G};
/* on: he stands on it. G: the crescent, already in its place under his feet */
export const moveBlade=(G,on,dt)=>{const B=BLADE;B.k=on?min(1,B.k+dt*5.5):max(0,B.k-dt*7);UN.k.value=1-(1-B.k)**3;UN.t.value=calm?0:UN.t.value+dt;UN.fast.value=ss(8,24,P.v)*1.4;G.visible=B.k>.01&&!P.hide;
 const jump=hypot(P.x-was.x,P.y-was.y,P.z-was.z);if(jump>4)live=false;if(calm||!on&&!live){live=false;ribbons.visible=false;was.set(P.x,P.y,P.z);return}
 G.updateWorldMatrix(true,false);/* on the start screen he floats on the spot, and there the air flows past him */const past=max(0,P.v*dt-jump),fx=-sin(P.a)*past,fz=-cos(P.a)*past;was.set(P.x,P.y,P.z);
 acc+=dt;const add=acc>=1/45;if(add)acc%=1/45;let any=false,n=0;
 TR.forEach((t,j)=>{a.copy(FROM[j]).applyMatrix4(G.matrixWorld);if(!live)for(const o of t){o.p.copy(a);o.s=0}if(add)t.unshift(t.pop());t[0].p.copy(a);t[0].s=on?ss(4,11,P.v)*B.k:0;
  t.forEach((o,i)=>{if(i){o.p.x+=fx;o.p.z+=fz;/* the air behind him goes on rolling a little */o.p.y+=sin(UN.t.value*3.2-i*.33+j*2.1)*dt*.32*(i/RN)}o.s=max(0,o.s-dt*(i?1.1:0));if(o.s>.02)any=true});
  for(let i=0;i<RN-1;i++,n++){const A=t[i],B1=t[i+1],k=n*12;e.copy(B1.p).sub(A.p).cross(v.copy(cam.position).sub(A.p)).normalize();const far=cam.position.distanceTo(A.p)*.0011;
   for(const[q,o,w]of[[0,A,i],[1,B1,i+1]]){const u=w/(RN-1),wd=(WIDE[j]+far)*min(1,.35+w/5)*(1-u*.9);l.copy(o.p).addScaledVector(e,wd);r.copy(o.p).addScaledVector(e,-wd);const b=k+q*6;pos[b]=l.x;pos[b+1]=l.y;pos[b+2]=l.z;pos[b+3]=r.x;pos[b+4]=r.y;pos[b+5]=r.z;uv[b]=1;uv[b+1]=u;uv[b+2]=o.s*(1-u*u);uv[b+3]=-1;uv[b+4]=u;uv[b+5]=o.s*(1-u*u)}}});
 live=on||any;ribbons.visible=live&&!P.hide;pa.needsUpdate=ua.needsUpdate=true};
