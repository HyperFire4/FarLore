/* What one sees of Vayren's cuts: slashes that fly, razor-thin lines in the air, gashes in the ground that close again, the great blade of wind,
   and for the Storm Shrine the shrine itself, the lid of clouds over the land and the circle on the ground. Metres in the world.
   Everything but the shrine and the clouds is laid into the one mesh of fight/ink.js */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,V,calm,now} from '../world/palette.js';
import {A} from '../world/region.js';
import {H,WATER} from '../world/land.js';
import {cam} from '../world/ink.js';
import * as I from '../fight/ink.js';
import {ST} from '../world/state.js';

const C=s=>{const c=new T.Color(s);return[c.r,c.g,c.b]};
export const WIND=C('#7fe9ff'),DEEP=C('#2f9fc6'),EARTH=['#6b5238','#8f7650','#4b3b2b','#a59a80'].map(C),WARM=C('#ffe9b0'),RIM=C('#bfeaf5');
export const rnd=(a,b)=>a+(b-a)*Math.random(),up=V(0,1,0);
const a=V(0,0,0),b=V(0,0,0),c=V(0,0,0),n=V(0,0,0),A0=V(0,0,0),B0=V(0,0,0),A1=V(0,0,0),B1=V(0,0,0);
/* the ground near a height, cheaply */
export const land=(x,z,y)=>{const g=A.ground(x,z,y+1.2);return max(g>y-6?g:H(x,z)>y+4?y:H(x,z),WATER(x,z))};

/* ---------- lines that hang in the air ---------- wait: comes later, pre: how long it is only a hair, before the cut lands (land is called then) */
const LINES=[];export const cutLine=(p,q,o={})=>{LINES.push({p:p.clone(),q:q.clone(),t:-(o.wait||0),w:.05,d:.3,pre:0,c:WIND,...o});if(LINES.length>260)LINES.shift()};
const two=[V(0,0,0),V(0,0,0),V(0,0,0),V(0,0,0),V(0,0,0)];
const lines=dt=>{for(let i=LINES.length-1;i>=0;i--){const o=LINES[i];o.t+=dt;if(o.t<0)continue;if(o.t>o.pre+o.d){LINES.splice(i,1);continue}
  const f=o.t-o.pre,g=min(1,o.t/.06);let w;if(f<0)w=.011+.004*sin(o.t*40+i);else{if(!o.done){o.done=true;o.land?.(o)}w=o.w*(f<.05?mix(.35,1,f/.05):1-ss(.05,o.d,f))}if(w<.002)continue;
  /* thicker further off, or one would not see it */const D=c.copy(o.p).distanceTo(cam.position);w=f<0?w+D*.0019:w*(1+D*.075);for(let j=0;j<5;j++)two[j].lerpVectors(o.p,o.q,j/4*g);I.strand(two,5,w,o.c,f<0?.85:1)}};

/* ---------- slashes that fly ---------- */
const FLY=[];export const slash=o=>{FLY.push({t:0,s:1.6,sp:95,at:0,met:new Set,from:o.p.clone(),n:V(0,0,0).crossVectors(o.d,o.w).normalize(),seed:Math.random()*9,...o});return FLY.at(-1)};
const NP=12,EDGE=Array.from({length:NP},()=>V(0,0,0));
const slashes=dt=>{for(let i=FLY.length-1;i>=0;i--){const o=FLY[i],was=o.at;o.t+=dt;o.at=min(o.len,o.t*o.sp);o.p.copy(o.from).addScaledVector(o.d,o.at);o.step?.(o,was);
  const k=min(1,.35+o.at/7),s=o.s*k,deep=s*(o.big?1.5:1.25),al=o.over?max(0,1-(o.over+=dt)/.10):1;
  for(let j=0;j<NP;j++){const q=mix(-1.2,1.2,j/(NP-1));EDGE[j].copy(o.p).addScaledVector(o.w,sin(q)*s/.93).addScaledVector(o.d,(cos(q)-1)*s*.85)}
  for(const e of[1,-1])for(let j=0;j<NP;j++){const z=sin((j+.5)/NP*PI);B1.copy(EDGE[j]);A1.copy(B1).addScaledVector(o.d,-deep*(.25+z)).addScaledVector(o.n,e*deep*.20*z);if(j)I.stretch(A0,B0,A1,B1,.12,.12,WIND,al*.9,al*.9,8,o.seed+e);A0.copy(A1);B0.copy(B1)}
  I.strand(EDGE,NP,(o.big?.13:.075)*(.6+.4*k)+.0026*c.copy(o.p).distanceTo(cam.position),WIND,al);
  if(!calm&&Math.random()<dt*(o.big?90:30)){const u=rnd(-1,1);I.bit(o.p.x+o.w.x*s*u,o.p.y+o.w.y*s*u,o.p.z+o.w.z*s*u,o.d.x*18+rnd(-3,3),o.d.y*18+rnd(-3,3),o.d.z*18+rnd(-3,3),{k:3,s:.018,l:22,d:.28,g:0,r:3,c:I.PALE})}
  if(o.at>=o.len&&!o.over){o.over=.001;o.end?.(o)}if(o.over>.1)FLY.splice(i,1)}};

/* ---------- gashes ---------- pts: places on the ground one after the other. They tear open from the first to the last, stay, and close again */
const GASH=[];export const gash=(pts,o={})=>{const m=pts.length;/* which way is across, at every point */const x=pts.map((p,i)=>{const u=pts[max(0,i-1)],v=pts[min(m-1,i+1)],l=hypot(v.x-u.x,v.z-u.z)||1;return V(-(v.z-u.z)/l,0,(v.x-u.x)/l)}),j=pts.map((_,i)=>i&&i<m-1?rnd(-.35,.35):0);
  GASH.push({pts,x,j,t:-(o.wait||0),w:.12,d:6,run:.12,seed:Math.random()*30,c:RIM,...o});if(GASH.length>90)GASH.shift();return GASH.at(-1)};
/* a straight one on the ground from (x,z) in the direction q, l long */
export const gashAt=(x,z,y,q,l,o)=>{const m=max(3,min(9,l/1.1|0)),P=[];for(let i=0;i<m;i++){const u=(i/(m-1)-.5)*l,X=x+sin(q)*u,Z=z+cos(q)*u,g=land(X,Z,y);if(abs(g-y)>2.5)continue;if(WATER(X,Z)>=g-.02&&H(X,Z)<g-.1)continue;P.push(V(X,g+.045,Z))}if(P.length>2)gash(P,o)};
const gashes=dt=>{for(let i=GASH.length-1;i>=0;i--){const o=GASH[i];o.t+=dt;if(o.t<0)continue;if(o.t>o.d){GASH.splice(i,1);continue}const m=o.pts.length,head=o.front?o.front():min(1,o.t/o.run),shut=1-ss(o.d-1.6,o.d,o.t);
  for(let k=0;k<m;k++){const u=k/(m-1),w=o.w*shut*min(1,max(0,(head-u)*m*.5))*min(1,min(u,1-u)*5+.05)*(1+.5*o.j[k]);const p=o.pts[k],X=o.x[k],s=o.j[k]*o.w*1.4;A1.set(p.x+X.x*(s-w),p.y,p.z+X.z*(s-w));B1.set(p.x+X.x*(s+w),p.y,p.z+X.z*(s+w));if(k)quad(A0,B0,A1,B1,(k-1)*1.3,k*1.3,o.c,.96,o.seed);A0.copy(A1);B0.copy(B1)}}};
/* kind 10 wants -1 to 1 across, stretch gives 0 to 1: two halves, mirrored in the middle */
const M0=V(0,0,0),M1=V(0,0,0),quad=(a0,b0,a1,b1,u0,u1,c,al,s)=>{M0.addVectors(a0,b0).multiplyScalar(.5);M1.addVectors(a1,b1).multiplyScalar(.5);I.stretch(M0,a0,M1,a1,u0,u1,c,al,al,10,s);I.stretch(M0,b0,M1,b1,u0,u1,c,al,al,10,s)};

/* ---------- the great blade of wind that runs along the ground ---------- */
const WAVE={t:99};export const wave=o=>{Object.assign(WAVE,{t:0,s:0,sp:50,out:0},o);const m=o.path.length;/* the ground opens behind it */if(o.split)gash(o.path.map(p=>p.clone()),{w:o.w,d:7.5,run:9,front:()=>WAVE.s/WAVE.L})};
export const alongPath=(P,u,o)=>{const x=max(0,min(.9999,u))*(P.length-1),i=x|0;return o.lerpVectors(P[i],P[i+1],x-i)};
const NV=9,BL=Array.from({length:NV},()=>V(0,0,0));
const waving=dt=>{const o=WAVE;if(o.t>8)return;const was=o.s;o.t+=dt;o.s=min(o.L,o.t*o.sp);if(o.s>=o.L)o.out+=dt;if(o.out>.35){o.t=99;return}o.step(was,o.s);const k=ss(0,.12,o.t)*(1-ss(0,.35,o.out)),h=o.h*k*(.75+.25*ss(0,.5,o.s/o.L));alongPath(o.path,o.s/o.L,c);const d=o.d,x=n.set(-d.z,0,d.x);
  for(let e=0;e<2;e++){/* a second, smaller one behind the first */const H1=h*(e?.62:1),back=e?2.6*o.h*.14:0;for(let j=0;j<NV;j++){const u=j/(NV-1);BL[j].copy(c).addScaledVector(d,-back+(sin(u*PI*.62)*.34-u*u*.52)*H1);BL[j].y+=u*H1-.1}
   for(const s of[1,-1])for(let j=0;j<NV;j++){const u=j/(NV-1),dp=H1*(.70-.45*u)*(j===NV-1?.1:1);B1.copy(BL[j]);A1.copy(B1).addScaledVector(d,-dp).addScaledVector(x,s*dp*.42);A1.y-=u*dp*.25;if(j)I.stretch(A0,B0,A1,B1,.06,.06,WIND,1-u*.2,1-u*.2,8,s*2+5+e+o.t*3);A0.copy(A1);B0.copy(B1)}
   I.strand(BL,NV,.045*H1*(e?.5:1),WIND,1,9,0,null,-.0+.12,1)}
  if(!calm)for(let i=0;i<(o.h>8?5:3);i++){const s=Math.random()<.5?1:-1;I.bit(c.x+x.x*s*.3,c.y+.1,c.z+x.z*s*.3,d.x*rnd(2,12)+x.x*s*rnd(2,7),rnd(2,8)*(.6+o.h*.05),d.z*rnd(2,12)+x.z*s*rnd(2,7),{k:i%3?6:3,s:i%3?rnd(.05,.17):.025,l:i%3?1:8,d:rnd(.4,.9),g:13,r:1,c:EARTH[i%4]})}};

/* ---------- the circle on the ground ---------- */
export const RING={k:0,r:14,p:V(0,0,0),a:0,ys:null};const RN=72;
export const setRing=(p,r)=>{RING.p.copy(p);RING.r=r;RING.ys=null};
const ring=()=>{const o=RING;if(o.k<=.004||o.a<=.01)return;const p=o.p;for(let e=0;e<2;e++){const r=o.r*o.k*(e?.93:1),w=(e?.05:.13)*(1+.3*sin(ST.time*9));for(let i=0;i<=RN;i++){const q=i/RN*PI*2,X=sin(q),Z=cos(q);const y=land(p.x+X*r,p.z+Z*r,p.y)+.07;A1.set(p.x+X*(r-w),y,p.z+Z*(r-w));B1.set(p.x+X*(r+w),y,p.z+Z*(r+w));if(i)quadLight(A0,B0,A1,B1,o.a*(e?.7:1));A0.copy(A1);B0.copy(B1)}}
  /* the edge of the field rises as a thin wall of wind */for(let i=0;i<=RN;i++){const q=i/RN*PI*2,X=sin(q),Z=cos(q),r=o.r*o.k,y=land(p.x+X*r,p.z+Z*r,p.y)+.05,h=(1.3+.8*sin(q*7+ST.time*3)+.5*sin(q*17-ST.time*5))*o.k;A1.set(p.x+X*r,y+h,p.z+Z*r);B1.set(p.x+X*r,y,p.z+Z*r);if(i)I.stretch(A0,B0,A1,B1,.35,.35,WIND,.5*o.a,.5*o.a,8,3);A0.copy(A1);B0.copy(B1)}};
const quadLight=(a0,b0,a1,b1,al)=>{I.stretch(a0,b0,a1,b1,.5,.5,WIND,al,al,3,0)};

export const drawFx=dt=>{gashes(dt);ring();waving(dt);slashes(dt);lines(dt)};
export const clearFx=()=>{LINES.length=FLY.length=GASH.length=0;WAVE.t=99;RING.k=RING.a=0;SH.k=0;SKY.k=0;for(const m of shrineParts())m.visible=false};

/* =============== THE STORM SHRINE =============== a ruined temple made of storm clouds. k: how far it has risen, cut: how far its upper half has slid off, fade: how far it has blown away */
export const SH={k:0,cut:0,fade:0,flash:0},SKY={k:0,open:0,dir:0};
const NOISE=`float h1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.29+n3(p*4.3+3.)*.16;}`;
let shrine,shell,lid;const shrineParts=()=>[shrine,shell,lid].filter(Boolean);export {shrineParts};
const build=()=>{const L=[],put=(g,x=0,y=0,z=0,r=[0,0,0],s=[1,1,1],cl=0)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...r)),V(...s)));g.deleteAttribute('uv');g.computeVertexNormals();g.setAttribute('cl',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(cl),1));L.push(g)};
  const box=(x,y,z,w,h,d,r)=>put(new T.BoxGeometry(w,h,d,max(1,w/2.2|0),max(1,h/2.2|0),1),x,y,z,r);let seed=3;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  /* the steps, broken at one side */for(let i=0;i<5;i++)box(i*.3,.5+i*.95,4.6-i*1.5,24-i*2.6,1.0,3.2);box(0,4.9,-4.4,15,1.2,7);
  /* pillars, one of them snapped, with rings */for(const[x,h,t]of[[-6.4,13,0],[-2.6,12.6,0],[2.6,12.6,0],[6.4,7.2,.05]]){for(const z of[-2.4,-6.6]){const H0=z<-3&&x>5?12.5:h;put(new T.CylinderGeometry(.62,.8,H0,9,4),x,5.3+H0/2,z,[0,0,t]);put(new T.CylinderGeometry(1.05,.95,.7,9),x,5.8,z);if(H0>12)put(new T.CylinderGeometry(1.15,.8,.9,9),x,5.1+H0,z)}}
  /* the roofs: two, curved upwards at the corners, a corner of the lower one gone */
  const roof=(y,w,d,h,gone)=>{const N=16,M=5,P=[];for(let e=0;e<4;e++)for(let i=0;i<N;i++)for(let j=0;j<M;j++){if(gone&&e===0&&i>N-5&&j<3)continue;const q=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]].map(([I_,J])=>{const u=I_/N*2-1,v=J/M,k=1-v*.86,lift=abs(u)**3*2.4*(1-v)**2,W=w/2*k,D=d/2*k,Y=y+h*v**.72*(1-.0*v)+lift;return e===0?[u*W,Y,D]:e===1?[W,Y,-u*D]:e===2?[-u*W,Y,-D]:[-W,Y,u*D]});P.push(...q[0],...q[1],...q[2],...q[2],...q[1],...q[3])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));put(g);
   /* thick edges */for(const[x,z,l,ry]of[[0,d/2,w,0],[0,-d/2,w,0],[w/2,0,d,PI/2],[-w/2,0,d,PI/2]])for(let i=0;i<8;i++){const u=(i+.5)/8*2-1;if(gone&&z>0&&u>.4)continue;const g=new T.BoxGeometry(l/8+.1,.75,.75);put(g,x+(ry?0:u*l/2),y+abs(u)**3*2.4-.1,z+(ry?-u*l/2*sin(ry)*(x>0?1:-1)*(x>0?1:-1):0),[0,ry,(ry?1:1)*u*abs(u)*.42])}};
  roof(17.6,24,16,5.4,true);roof(24.6,15,10.5,6.2,false);box(0,23.4,-4.5,9,3,6);
  for(const g of L)if(!g.attributes.cl)throw 1;
  /* the roofs are centred over the pillars */
  /* a great broken ring behind the roof, like the eye of the storm */{const g=new T.TorusGeometry(12.5,.85,7,46,PI*1.72);put(g,0,24,-10,[0,0,-.95]);put(new T.TorusGeometry(9.6,.32,5,40,PI*1.5),0,24,-10,[0,0,.6]);for(let i=0;i<9;i++){const q=i/9*PI*2;put(new T.OctahedronGeometry(1),sin(q)*15.4,24+cos(q)*15.4,-10,[0,0,-q],[.55,1.9,.55])}}
  /* pieces that hang in the air */for(let i=0;i<9;i++)box(mix(-15,15,r()),mix(9,32,r()),mix(-9,2,r()),mix(.8,2.4,r()),mix(.7,1.6,r()),mix(.8,1.8,r()),[r()*3,r()*3,r()*3]);
  /* clouds that carry it */for(let i=0;i<30;i++){const q=i*2.4,R=mix(6,19,((i*.618)%1)),s=mix(2.2,5.2,r());put(new T.IcosahedronGeometry(1,2),cos(q)*R,mix(-.8,1.6,r())+(R>15?1.5*r():0),sin(q)*R*.62-3,[r(),r()*6,0],[s*1.35,s*.72,s],1)}
  for(let i=0;i<9;i++){const q=i/9*PI*2+.3,s=mix(1.6,3,r());put(new T.IcosahedronGeometry(1,2),sin(q)*14.5,24+cos(q)*14.5,-11,[0,r()*6,0],[s*1.5,s*.8,s],1)}
  const g=mergeGeometries(L);/* normals smooth enough for the outline: pushed out from the middle of each piece */return g};
const UN={k:{value:0},cut:{value:0},fade:{value:0},t:{value:0},flash:{value:0},w:{value:.10}};
const VERT=ink=>`attribute float cl;varying vec3 p,nn,wp;varying float c;uniform float k,cut,t,w;${NOISE}
void main(){vec3 q=position,m=normal;c=cl;if(cl>.5){float j=fb(position*.35+vec3(0.,-t*.25,t*.1));q+=m*(j-.45)*2.2;}
 p=q;${ink?'q+=m*w*(cl>.5?1.6:1.);':''}
 /* it comes up out of the ground, the clouds first */float s=cl>.5?smoothstep(0.,.45,k):1.;if(cl>.5)q*=vec3(mix(.3,1.,s),s,mix(.3,1.,s));else q.y-=(1.-k)*(34.+2.*sin(position.x));
 /* above a slanted line everything slides off sideways */float up_=step(0.,p.y-15.-p.x*.42);q+=up_*cut*vec3(-6.5,-2.7,0.)*1.;
 vec4 o=modelMatrix*vec4(q,1.);wp=o.xyz;nn=normalize(mat3(modelMatrix)*m);gl_Position=projectionMatrix*viewMatrix*o;}`;
const FRAG=ink=>`varying vec3 p,nn,wp;varying float c;uniform float k,cut,fade,t,flash;uniform vec3 fogC;${NOISE}
void main(){float j=fb(p*.42+vec3(0.,-t*.35,0.));
 /* it dissolves into rags, from above */if(j<fade*1.25-.12-(.02*p.y)*(1.-fade))discard;if(k<.999&&wp.y<${'-1e3'})discard;
 float edge=abs(p.y-15.-p.x*.42);
 ${ink?'gl_FragColor=vec4(.012,.016,.035,1.);':`vec3 N=normalize(nn);if(!gl_FrontFacing)N=-N;vec3 V_=normalize(cameraPosition-wp);float l=dot(N,normalize(vec3(-.35,.75,.45))),a=l+ (j-.5)*1.1;
 vec3 o=mix(vec3(.075,.10,.18),vec3(.20,.25,.36),smoothstep(.02,.06,a));o=mix(o,vec3(.46,.54,.66),smoothstep(.62,.66,a));if(c>.5)o=mix(vec3(.12,.15,.24),mix(vec3(.30,.35,.46),vec3(.66,.72,.80),smoothstep(.50,.55,a)),smoothstep(.02,.07,a));
 /* lightning runs through it */float v=abs(fb(p*.23+vec3(t*.12,t*.3,0.))-.5);o+=vec3(.55,.95,1.)*(1.-smoothstep(.0,.016,v))*(.35+1.6*flash)*step(c,.5);o+=vec3(.35,.5,.6)*flash*.8*smoothstep(-.2,.8,a);
 float rim=pow(1.-abs(dot(N,V_)),3.);o+=vec3(.5,.85,1.)*step(.55,rim)*.45;
 if(cut>.001)o=mix(o,vec3(1.),1.-smoothstep(.10,.34,edge));o=mix(o,vec3(.9,.98,1.),smoothstep(.10,.02,j-(fade*1.25-.12-(.02*p.y)*(1.-fade)))*step(.01,fade));
 gl_FragColor=vec4(o,1.);`}
 #include <colorspace_fragment>
}`;
/* the lid of clouds: one flat piece high above. open: how far it is split along dir */
const LM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{k:{value:0},open:{value:0},t:{value:0},flash:UN.flash},vertexShader:'varying vec2 u;void main(){u=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec2 u;uniform float k,open,t,flash;${NOISE}
void main(){float r=length(u);vec2 s=vec2(atan(u.y,u.x),r);float sw=t*.05+6./(1.+r*.03);mat2 m=mat2(cos(sw),-sin(sw),sin(sw),cos(sw));vec2 q=m*u;
 float j=fb(vec3(q*.021,t*.05)),i=fb(vec3(q*.055+9.,t*.09));float a=smoothstep(0.,.25,k*1.45-r/430.+ (j-.5)*.35);
 vec3 o=mix(vec3(.05,.065,.12),vec3(.15,.18,.27),smoothstep(.40,.44,j));o=mix(o,vec3(.30,.35,.46),smoothstep(.52,.56,j+.25*(i-.5)));o=mix(o,vec3(.02,.03,.06),smoothstep(.022,.008,abs(j-.47)));o+=vec3(.5,.7,.9)*flash*smoothstep(.45,.6,i);
 float w=open*(70.+20.*(i-.5)),d=abs(u.x+ (fb(vec3(u.y*.06,3.,1.))-.5)*14.*smoothstep(0.,.3,open))-w;if(open>.0005){float e=smoothstep(26.*open+3.,0.,d);o=mix(o,vec3(1.,.93,.74),e*.95);a*=smoothstep(-1.2,.6,d);}
 a*=1.-smoothstep(300.,430.,r);if(a<.004)discard;gl_FragColor=vec4(o,a);
 #include <colorspace_fragment>
}`});
export const makeFx=()=>{const g=build(),mk=ink=>{const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:UN,vertexShader:VERT(ink),fragmentShader:FRAG(ink),side:ink?T.BackSide:T.DoubleSide}));m.frustumCulled=false;m.visible=false;m.matrixAutoUpdate=false;return m};shrine=mk(false);shell=mk(true);const p=new T.PlaneGeometry(900,900,1,1).rotateX(-PI/2);lid=new T.Mesh(p,LM());lid.frustumCulled=false;lid.visible=false;lid.renderOrder=-1;return[shrine,shell,lid]};
/* p: where it stands, a: which way it faces, s: how large */
export const placeShrine=(p,q,s=1)=>{for(const m of[shrine,shell]){m.matrix.compose(p,new T.Quaternion().setFromAxisAngle(up,q),V(s,s,s));m.matrixWorldNeedsUpdate=true}UN.w.value=.10/s};
export const moveShrine=dt=>{const on=SH.k>.002&&SH.fade<.999;shrine.visible=shell.visible=on;UN.k.value=SH.k;UN.cut.value=SH.cut;UN.fade.value=SH.fade;UN.t.value+=dt;SH.flash*=Math.exp(-dt*7);UN.flash.value=SH.flash;lid.visible=SKY.k>.004;if(lid.visible){lid.position.set(SKY.x,SKY.y,SKY.z);lid.rotation.y=SKY.dir;const u=lid.material.uniforms;u.k.value=SKY.k;u.open.value=SKY.open;u.t.value+=dt}};
