/* Everything one sees flying about in a fight: strokes of ink behind the blades, feathers, sparks, glowing eyes and the moon.
   All of it is one mesh of flat pieces, laid out anew every frame, and it is not drawn at all when nothing happens.
   The darkness of the great attacks is one more piece that covers the whole picture. This file is only downloaded for a hero who fights */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,mix,ss,V,calm} from '../world/palette.js';
import {S as SCENE,R,cam} from '../world/ink.js';
import {keep} from '../world/region.js';

const NOISE=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}`;
const QUADS=3200,pos=new Float32Array(QUADS*12),col=new Float32Array(QUADS*16),uvk=new Float32Array(QUADS*16),g=new T.BufferGeometry();
{const ix=[];for(let i=0;i<QUADS;i++){const a=i*4;ix.push(a,a+1,a+2,a+2,a+1,a+3)}g.setIndex(ix)}
const at=(n,a,s)=>{const b=new T.BufferAttribute(a,s).setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b},pa=at('position',pos,3),ca=at('color',col,4),ua=at('uvk',uvk,4);
/* uvk: place on the piece, which kind it is, and a number that differs from piece to piece.
   kinds: 0 stroke of a wet brush, 1 feather, 2 soft glow, 3 plain line with thin ends, 4 moon, 5 spark of a hit, 6 blot, 7 burning eye,
   8 sheet of cutting wind, 9 razor-thin cut: white, then its colour, then ink, 10 gash in the ground, 11 beam of light,
   12 band of running water, 13 drop of water, 14 ring of foam */
const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec4 color;attribute vec4 uvk;varying vec4 c;varying vec4 q;void main(){c=color;q=uvk;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec4 c;varying vec4 q;${NOISE}
void main(){vec2 u=q.xy;float a=c.a,k=q.z;vec3 o=c.rgb;
 if(k<.5){/* u.x: how old, 0 to 1. u.y: 0 at the hand, 1 at the tip. The older, the drier the brush */
  float hair=n2(vec2(u.x*3.+q.w,u.y*17.+q.w*7.)),dry=n2(vec2(u.x*11.+q.w*3.,u.y*30.)),edge=min(u.y*5.,(1.-u.y)*9.);
  float body=smoothstep(0.,.35,edge-.45*hair)*smoothstep(-.06,.10,1.02-u.x*1.05-dry*(.25+.65*u.x)-(1.-u.y)*.42*u.x);
  float rim=smoothstep(.80,.88,u.y)*smoothstep(1.,.94,u.y)*(1.-u.x);o=mix(o,vec3(.80,.93,1.),rim*.9);a*=body;}
 else if(k<1.5){float y=u.y*.5+.5,w=.86*pow(max(0.,sin(3.1416*pow(y,.72))),.55)*mix(1.,.55,y),x=abs(u.x);
  float cut=step(.5,n2(vec2(floor(y*13.),q.w*9.)))*smoothstep(.45,.95,x/max(w,.01))*.9*step(fract(y*13.),.35);
  a*=1.-smoothstep(w-.10,w,x+cut);if(y<.16)a=max(a,c.a*(1.-smoothstep(.05,.09,x)));float rib=1.-smoothstep(.02,.07,x);
  o=mix(o,o*2.4+vec3(.16,.19,.28),max(rib,smoothstep(w-.30,w-.14,x)*.75));}
 else if(k<2.5){float r=length(u);a*=pow(max(0.,1.-r),2.2);o=mix(o,vec3(1.),smoothstep(.45,.0,r)*.8);}
 else if(k<3.5){a*=(1.-smoothstep(.55,1.,abs(u.y)))*smoothstep(0.,.12,u.x)*smoothstep(1.,.75,u.x);}
 else if(k<4.5){float r=length(u),d=1.-smoothstep(.555,.565,r),m=n2(u*5.+3.)*.6+n2(u*13.)*.4;o=mix(vec3(.30,.42,.85),mix(vec3(.96,.97,.90),vec3(.70,.76,.86),smoothstep(.46,.64,m)),d);a*=max(d,pow(max(0.,1.-r),2.)*.75);}
 else if(k<5.5){float r=length(u),t=atan(u.y,u.x),s=abs(fract(t*1.4324+q.w)-.5)*2.,l=mix(.30,.98,pow(s,2.2)*(.6+.4*h1(vec2(floor(t*1.4324+q.w),q.w))));float i=1.-smoothstep(l-.05,l,r),w=1.-smoothstep(l*.70-.04,l*.70,r);o=mix(vec3(.03,.03,.06),o,w);a*=i;}
 else if(k>11.5){
  if(k<12.5){/* u.x: along it, runs on with the water. u.y: across, -1 to 1 */float d=abs(u.y),e=n2(vec2(u.x*4.+q.w,u.y*1.3+q.w))*.20,st=n2(vec2(u.x*1.7-q.w*3.,u.y*5.+q.w)),p=fwidth(u.y);o=mix(o*.52,o,smoothstep(.34,.40,st));o=mix(o,mix(o,vec3(1.),.72),smoothstep(.62,.66,st));o=mix(o,vec3(.95,1.,1.),smoothstep(.60-e,.64-e,d));o=mix(o,vec3(.02,.12,.22),smoothstep(.86-e-p,.88-e,d));a*=1.-smoothstep(.98-e-p,1.-e,d);}
  else if(k<13.5){float r=length(u),p=fwidth(r);o=mix(o,o*.6,smoothstep(.0,.1,-u.y-.25-.3*u.x*u.x));o=mix(o,vec3(1.),1.-smoothstep(.20,.26,length(u-vec2(-.28,.32))));o=mix(o,vec3(.02,.12,.22),smoothstep(.76-p,.78,r));a*=1.-smoothstep(1.-p,1.,r);}
  else{/* q.w: how far it has run out */float r=length(u),t=atan(u.y,u.x),f=fract(q.w),w=.16*(1.-f)+.012,n=(n2(vec2(t*3.+floor(q.w),f*3.))-.5)*.16*f,d=abs(r-.84+n);o=mix(o,vec3(.97,1.,1.),1.-smoothstep(w*.5,w*.6,d));a*=(1.-smoothstep(w*.9,w,d))*(1.-f*f);}}
 else if(k>7.5){
  if(k<8.5){/* u.x: 0 new, 1 gone. u.y: 1 at the edge that cuts */float st=n2(vec2(u.y*16.+q.w*7.,u.x*2.+q.w)),e=smoothstep(.80,.90,u.y),i=smoothstep(.955,.975,u.y),b=pow(u.y,2.4)*(.22+.78*smoothstep(.42,.62,st));o=mix(mix(o,vec3(1.),smoothstep(.55,.9,st)*.7),vec3(1.),e);o=mix(o,vec3(.03,.05,.10),i);a*=max(b*.85,e)*(1.-u.x)*(1.-smoothstep(.985,1.,u.y));}
  else if(k<9.5){/* u.x: along it, 0 to 1. u.y: across, -1 to 1 */float w=pow(max(0.,sin(3.1416*u.x)),.6),d=abs(u.y)/max(w,.001);o=mix(mix(vec3(1.),o,smoothstep(.36,.48,d)),vec3(.02,.03,.07),smoothstep(.62,.70,d));a*=1.-smoothstep(.90,1.,d);}
  else if(k<10.5){float j=(n2(vec2(u.x*3.1,q.w))-.5)*.5,d=abs(u.y)*1.25+j*.6;o=mix(vec3(.015,.018,.035),o,smoothstep(.62,.70,d));a*=1.-smoothstep(.84,.96,d);}
  else{float x=1.-abs(u.x);a*=x*x*(.55+.45*n2(vec2(u.x*5.+q.w,q.w)))*smoothstep(1.,.4,abs(u.y));}}
 else if(k>6.5){/* a narrow eye that burns */float x=u.x,h=(1.-x*x)*.62,y=u.y-.12*x*x,i=1.-smoothstep(h-.16,h,abs(y));o=mix(o,vec3(1.),smoothstep(.62,.1,abs(y)/max(h,.01))*.92);a*=i;}
 else{float r=length(u),t=atan(u.y,u.x),l=.55+.40*n2(vec2(t*2.2+q.w*5.,q.w*11.));a*=1.-smoothstep(l-.06,l,r);}
 if(a<.004)discard;gl_FragColor=vec4(o,a);
 #include <colorspace_fragment>
}`});
const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=50;mesh.visible=false;

/* ---- laying out the pieces ---- */
const C=s=>{const c=new T.Color(s);return[c.r,c.g,c.b]};
export const INK=C('#0a0b14'),STEEL=C('#39415a'),PALE=C('#dff2ff'),TEAL=C('#35f0dc'),STRAW=['#e8c052','#c99a35','#f3dc8c'].map(C),GOLD=C('#ffd34d'),WOOD=['#b87238','#8a5a34','#d8a262'].map(C);
let n=0;const e=V(0,0,0),v=V(0,0,0),w=V(0,0,0),q0=V(0,0,0),q1=V(0,0,0);
const corner=(i,x,y,z,c,a,ux,uy,k,s)=>{const p=i*3,q=i*4;pos[p]=x;pos[p+1]=y;pos[p+2]=z;col[q]=c[0];col[q+1]=c[1];col[q+2]=c[2];col[q+3]=a;uvk[q]=ux;uvk[q+1]=uy;uvk[q+2]=k;uvk[q+3]=s};
/* a flat piece round p with half sides a and b */
const piece=(p,a,b,c,k,al,s=0)=>{if(n>=QUADS)return;const i=n++*4;corner(i,p.x-a.x-b.x,p.y-a.y-b.y,p.z-a.z-b.z,c,al,-1,-1,k,s);corner(i+1,p.x+a.x-b.x,p.y+a.y-b.y,p.z+a.z-b.z,c,al,1,-1,k,s);corner(i+2,p.x-a.x+b.x,p.y-a.y+b.y,p.z-a.z+b.z,c,al,-1,1,k,s);corner(i+3,p.x+a.x+b.x,p.y+a.y+b.y,p.z+a.z+b.z,c,al,1,1,k,s)};
/* one that faces the eye */
const faceEye=(p,r,c,k,al,rot=0,s=0)=>{const m=cam.matrixWorld.elements,x=cos(rot)*r,y=sin(rot)*r;q0.set(m[0]*x+m[4]*y,m[1]*x+m[5]*y,m[2]*x+m[6]*y);q1.set(-m[0]*y+m[4]*x,-m[1]*y+m[5]*x,-m[2]*y+m[6]*x);piece(p,q0,q1,c,k,al,s)};
/* one stretch of a stroke: from the points a0 (hand) and b0 (tip) to a1 and b1, t0 and t1 old */
const stretch=(a0,b0,a1,b1,t0,t1,c,al0,al1,k,s)=>{if(n>=QUADS)return;const i=n++*4;corner(i,a0.x,a0.y,a0.z,c,al0,t0,0,k,s);corner(i+1,b0.x,b0.y,b0.z,c,al0,t0,1,k,s);corner(i+2,a1.x,a1.y,a1.z,c,al1,t1,0,k,s);corner(i+3,b1.x,b1.y,b1.z,c,al1,t1,1,k,s)};
/* a line from a to b that faces the eye */
const line=(a,b,wd,c,al)=>{if(n>=QUADS)return;e.copy(b).sub(a).cross(v.copy(cam.position).sub(a)).normalize().multiplyScalar(wd);const i=n++*4;corner(i,a.x-e.x,a.y-e.y,a.z-e.z,c,al,0,-1,3,0);corner(i+1,a.x+e.x,a.y+e.y,a.z+e.z,c,al,0,1,3,0);corner(i+2,b.x-e.x,b.y-e.y,b.z-e.z,c,al,1,-1,3,0);corner(i+3,b.x+e.x,b.y+e.y,b.z+e.z,c,al,1,1,3,0)};

/* a band through the first num points of P that faces the eye, wd(u) wide. n: which way is across, for a band that lies on the ground */
const s0=V(0,0,0),s1=V(0,0,0),s2=V(0,0,0),s3=V(0,0,0);
const strand=(P,num,wd,c,al,k=9,s=0,across=null,u0=0,u1=1)=>{for(let i=0;i<num;i++){const a=P[max(0,i-1)],b=P[min(num-1,i+1)],u=mix(u0,u1,i/(num-1)),w=typeof wd==='function'?wd(i/(num-1)):wd;if(across)e.copy(across);else e.copy(b).sub(a).cross(v.copy(cam.position).sub(P[i])).normalize();s2.copy(P[i]).addScaledVector(e,-w);s3.copy(P[i]).addScaledVector(e,w);
  if(i&&n<QUADS){const q=n++*4,U=mix(u0,u1,(i-1)/(num-1));corner(q,s0.x,s0.y,s0.z,c,al,U,-1,k,s);corner(q+1,s1.x,s1.y,s1.z,c,al,U,1,k,s);corner(q+2,s2.x,s2.y,s2.z,c,al,u,-1,k,s);corner(q+3,s3.x,s3.y,s3.z,c,al,u,1,k,s)}s0.copy(s2);s1.copy(s3)}};
/* more to be laid out by whoever fights, every frame */
export const MORE=[];export {piece,faceEye,stretch,line,strand};

/* ---- the strokes behind his blades. on: how strongly this blade draws right now, life: how long the ink stays ---- */
const TN=40;export const TRAIL=[0,1].map(i=>({on:0,life:.26,c:INK,k:0,seed:i*3.7,l:Array.from({length:TN},()=>({a:V(0,0,0),b:V(0,0,0),t:9,s:0}))}));
/* a new place of blade i: root and tip in the world */
export const draw=(i,a,b)=>{const t=TRAIL[i];if(!t.on&&t.l[0].s===0)return;const o=t.l.pop();o.a.copy(a);o.b.copy(b);o.t=0;o.s=t.on;t.l.unshift(o)};
const cr=(p0,p1,p2,p3,k,o)=>{const k2=k*k,k3=k2*k,a=(-k3+2*k2-k)/2,b=(3*k3-5*k2+2)/2,c=(-3*k3+4*k2+k)/2,d=(k3-k2)/2;return o.set(p0.x*a+p1.x*b+p2.x*c+p3.x*d,p0.y*a+p1.y*b+p2.y*c+p3.y*d,p0.z*a+p1.z*b+p2.z*c+p3.z*d)};
const A0=V(0,0,0),B0=V(0,0,0),A1=V(0,0,0),B1=V(0,0,0),SUB=5;
const trails=dt=>{for(const t of TRAIL){for(const o of t.l)o.t+=dt;for(let i=0;i<TN-1;i++){const p=t.l[i],q=t.l[i+1];if(p.s<=0&&q.s<=0||p.t>t.life||q.t-p.t>.2)continue;const o=t.l[max(0,i-1)],r=t.l[min(TN-1,i+2)],P=o.s||!i?o:p,Q=r.s?r:q;
  for(let j=0;j<=SUB;j++){const k=j/SUB,m=min(1,mix(p.t,q.t,k)/t.life);cr(P.a,p.a,q.a,Q.a,k,A1);cr(P.b,p.b,q.b,Q.b,k,B1);A1.lerp(B1,.15+.5*m);if(j)stretch(A0,B0,A1,B1,T0,m,t.c,S0,mix(p.s,q.s,k)*.96,t.k,t.seed);A0.copy(A1);B0.copy(B1);T0=m;S0=mix(p.s,q.s,k)*.96}}}};let T0=0,S0=0;

/* ---- great strokes in the air that need no blade: part of a circle round o, from angle a0 to a1 in the plane of u and w ---- */
const ARCS=[];export const arc=o=>{ARCS.push({t:0,d:.4,wid:.5,c:INK,seed:Math.random()*9,k:0,...o});if(ARCS.length>26)ARCS.shift()};
const arcs=dt=>{for(let i=ARCS.length-1;i>=0;i--){const o=ARCS[i];o.t+=dt;if(o.t>o.d){ARCS.splice(i,1);continue}if(o.t<0)continue;const N=22,head=min(1,o.t/(o.d*.28)),old=ss(.25,1,o.t/o.d);
  for(let j=0;j<=N;j++){const u=j/N*head,q=mix(o.a0,o.a1,u),z=sin(min(1,(u*.96+.03))*PI)**.6*o.wid*(1-old*.5),c=cos(q),s=sin(q),r0=o.r-z*.6,r1=o.r+z*.4;A1.copy(o.o).addScaledVector(o.u,c*r0).addScaledVector(o.w,s*r0);B1.copy(o.o).addScaledVector(o.u,c*r1).addScaledVector(o.w,s*r1);const m=min(1,old+(1-u/max(.01,head))*.35);if(j)stretch(A0,B0,A1,B1,T0,m,o.c,.97,.97,o.k,o.seed);A0.copy(A1);B0.copy(B1);T0=m}}};

/* ---- loose pieces: feathers, straw, sparks, blots ---- */
const MAX=420,BIT=Array.from({length:MAX},()=>({p:V(0,0,0),v:V(0,0,0),t:9,d:0}));let nb=0,alive=0;
/* k: kind, s: size, l: how many times longer than wide, g: how fast it falls, r: how much the air slows it, floor: height at which it stays, wait: starts later */
export const bit=(x,y,z,vx,vy,vz,o)=>{const b=BIT[nb++%MAX];b.p.set(x,y,z);b.v.set(vx,vy,vz);Object.assign(b,{t:-(o.wait||0),d:.8,k:1,s:.1,l:2.6,g:2,r:1.6,c:INK,q:Math.random()*6.3,w:(Math.random()-.5)*9,floor:-1e9,fix:null,hit:false,a:1,tail:0},o);b.d*=1;alive=1;return b};
const rnd=(a,b)=>a+(b-a)*Math.random();
/* a burst of feathers. k: how strong */
export const feathers=(x,y,z,num,k=1,o={})=>{if(calm)num=num/3|0;for(let i=0;i<num;i++){const a=rnd(0,6.3),u=rnd(-.4,1),h=Math.sqrt(1-u*u*.8),f=rnd(1.5,5.5)*k;bit(x+cos(a)*.3,y+rnd(-.7,.7),z+sin(a)*.3,cos(a)*h*f,u*f+1,sin(a)*h*f,{d:rnd(.7,1.5),s:rnd(.06,.13),l:rnd(2.2,3.2),g:rnd(1.4,3.2),r:2.6,c:i%4?INK:STEEL,...o})}};
/* where a blade strikes: a spark, and chips of whatever was struck */
export const strikeAt=(x,y,z,dx,dz,k,chips)=>{bit(x,y,z,0,0,0,{k:5,s:.42+.30*k,l:1,d:.13+.05*k,g:0,r:0,c:PALE,w:0,grow:1});if(!chips)return;const m=calm?3:6+8*k|0;for(let i=0;i<m;i++)bit(x,y,z,dx*rnd(1,5)+rnd(-2.4,2.4),rnd(.5,4.5),dz*rnd(1,5)+rnd(-2.4,2.4),{k:3,s:rnd(.016,.03),l:rnd(5,9),d:rnd(.5,.95),g:11,r:1,c:chips[i%chips.length]})};
const X=V(0,0,0),Y=V(0,0,0);
const bits=dt=>{alive=0;for(const b of BIT){if(b.t>=b.d)continue;alive=1;b.t+=dt;if(b.t<0)continue;let al=min(1,(b.d-b.t)*4)*b.a;
  if(!b.stuck){const E=Math.exp(-dt*b.r);b.v.multiplyScalar(E);b.v.y-=b.g*dt;b.p.addScaledVector(b.v,dt);if(b.p.y<b.floor&&b.v.y<0){b.p.y=b.floor;b.stuck=true;if(b.land)b.t=max(b.t,b.d-b.land)}else b.q+=b.w*dt}
  if(b.k===5||b.k===2||b.k===6||b.k===4||b.k===13&&!b.dart){const s=b.s*(b.grow?mix(.55,1.15,min(1,b.t/b.d*2)):b.fade?1-b.t/b.d:1);faceEye(b.p,s,b.c,b.k,al,b.k===5?b.q:0,b.q);continue}
  /* thrown feathers point where they fly, loose ones tumble and rock */
  if(b.dart){Y.copy(b.stuck?b.old:b.v).normalize();(b.old??=V(0,0,0)).copy(Y);X.copy(cam.position).sub(b.p).cross(Y).normalize()}
  else{const c=cos(b.q),s=sin(b.q),r=sin(b.q*.7+b.s*90);Y.set(c*.8,s*.55+.25*r,s).normalize();X.set(-s,.5*r,c).addScaledVector(Y,-(-s*Y.x+.5*r*Y.y+c*Y.z)).normalize()}
  if(b.k===3){line(w.copy(b.p).addScaledVector(Y,-b.s*b.l),v0.copy(b.p).addScaledVector(Y,b.s*b.l),b.s,b.c,al);continue}
  if(b.tail&&!b.stuck){v0.copy(b.p).addScaledVector(Y,-b.tail);line(v0,b.p,b.s*.55,INK,al*.75)}
  X.multiplyScalar(b.s);Y.multiplyScalar(b.s*b.l);piece(b.p,X,Y,b.c,b.k===13?13:1,al,b.q)}};const v0=V(0,0,0);
export const BITS=BIT;

/* ---- glowing eyes, and the moon behind him ---- */
export const GLOW={eyes:[V(0,0,0),V(0,0,0)],k:0,s:.05,moon:V(0,0,0),mk:0,ms:60};
const glow=()=>{if(GLOW.mk>.01)faceEye(GLOW.moon,GLOW.ms,INK,4,GLOW.mk);if(GLOW.k>.01){const m=cam.matrixWorld.elements,l=GLOW.eyes;/* which of the two is on the right in the picture decides how they slant */w.copy(l[1]).sub(l[0]);const f=w.x*m[0]+w.y*m[1]+w.z*m[2]>0?-1:1;l.forEach((p,i)=>{/* a little towards the eye of the camera, so that neither hood nor hands cover them */e.copy(cam.position).sub(p);const D=e.length(),b=GLOW.halo?.07:min(.75,D*.4);v0.copy(p).addScaledVector(e,b/D);const z=GLOW.s*(1-b/D),s=(i?1:-1)*f*-.30,c=cos(s),n=sin(s);/* halo: the eyes themselves are painted on his face, and only a little light around them is laid over it */if(GLOW.halo){faceEye(v0,z*2.5,TEAL,2,GLOW.k*.42);return}faceEye(v0,z*4.6,TEAL,2,GLOW.k*.5);const a=z*1.35,h=z*.8*min(1,GLOW.k);X.set(m[0]*c+m[4]*n,m[1]*c+m[5]*n,m[2]*c+m[6]*n).multiplyScalar(a);Y.set(-m[0]*n+m[4]*c,-m[1]*n+m[5]*c,-m[2]*n+m[6]*c).multiplyScalar(h);piece(v0,X,Y,TEAL,7,min(1,GLOW.k*2))})}};

/* ---- the darkness ---- k: how dark, f: how far the ink has run over the picture from the point c, cut: how far it has been cut open along a slanted line,
   s: how much light is left round the point p */
export const DARK={k:0,f:0,cut:0,c:new T.Vector2(.5,.5),line:0,ang:.32,s:0,p:new T.Vector2(.5,.5)};
const dm=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{k:{value:0},f:{value:0},cut:{value:0},c:{value:DARK.c},s:{value:0},p0:{value:DARK.p},asp:{value:1},t:{value:0},line:{value:0},ang:{value:.32}},vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`varying vec2 u;uniform float k,f,cut,asp,t,line,ang,s;uniform vec2 c,p0;${NOISE}
void main(){vec2 p=(u-c)*vec2(asp,1.);float r=length(p),q=atan(p.y,p.x),tongue=n2(vec2(q*3.2,r*1.5-t*.35))*.55+n2(vec2(q*9.,r*4.-t*.8))*.25;
 float in_=smoothstep(-.02,.02,f*2.9-r-tongue*(.25+r*.6)),wash=n2(p*3.+t*.06)*.6+n2(p*9.-t*.05)*.4;
 vec3 o=mix(vec3(.006,.007,.018),vec3(.020,.026,.075),wash*smoothstep(1.,.75,k)+.25*(1.-smoothstep(0.,.9,length(u-.5))));vec2 z=(u-p0)*vec2(asp,1.);float a=in_*k*(1.-s*exp(-dot(z,z)*5.));
 vec2 m=(u-.5)*vec2(asp,1.);float d=dot(m,vec2(-sin(ang),cos(ang))),l=dot(m,vec2(cos(ang),sin(ang))),j=(n2(vec2(l*9.,3.))-.5)*.05*smoothstep(0.,.1,cut);
 float open=1.-smoothstep(cut*1.5-.012,cut*1.5,abs(d)+j-step(cut,.0001));a*=1.-open*step(.0001,cut);
 float li=line*(1.-smoothstep(.0,.004+.020*line,abs(abs(d)-cut*1.5)))*smoothstep(1.,.0,abs(l)*.62);o=mix(o,vec3(.93,1.,1.),li);a=max(a,li);
 if(a<.003)discard;gl_FragColor=vec4(o,a);
 #include <colorspace_fragment>
}`});
const dark=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),dm);dark.frustumCulled=false;dark.renderOrder=40;dark.visible=false;

export const inkParts=[mesh,dark];
export const clearInk=()=>{for(const b of BIT)b.t=b.d;for(const t of TRAIL){t.on=0;for(const o of t.l)o.s=0}ARCS.length=0;GLOW.k=GLOW.mk=0;Object.assign(DARK,{k:0,f:0,cut:0,line:0,s:0});mesh.visible=dark.visible=false};
export const moveInk=dt=>{n=0;cam.updateMatrixWorld();glow();trails(dt);arcs(dt);if(alive)bits(dt);for(const f of MORE)f(dt);mesh.visible=n>0;if(n){g.setDrawRange(0,n*6);for(const[a,s]of[[pa,12],[ca,16],[ua,16]]){a.clearUpdateRanges();a.addUpdateRange(0,n*s);a.needsUpdate=true}}
  dark.visible=DARK.k>.003||DARK.line>.003;if(dark.visible){const u=dm.uniforms;u.k.value=DARK.k;u.s.value=DARK.s;u.f.value=DARK.f;u.cut.value=DARK.cut;u.line.value=DARK.line;u.ang.value=DARK.ang;u.asp.value=cam.aspect;u.t.value+=dt}};
/* the shaders are made ready beforehand, so that the first stroke does not make the picture stutter */
export const warm=(...more)=>{const l=[mesh,dark,...more],was=l.map(m=>m.visible);for(const m of l)m.visible=true;const s=new T.Scene();s.fog=SCENE.fog;const back=l.map(m=>m.parent);s.add(...l);try{R.compile(s,cam)}catch(e){}l.forEach((m,i)=>{m.visible=was[i];back[i]?back[i].add(m):m.removeFromParent()})};
keep(mesh,dark);
