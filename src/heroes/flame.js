/* The Flame Prince's fire: one paint for everything that is made of flames (bow, arrows, wings), and one mesh of flat pieces for sparks,
   ribbons and glow. All of it is moved by the graphics card or laid out anew every frame, and not drawn at all when nothing burns */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,min,max,mix,V,calm} from '../world/palette.js';
import {cam} from '../world/ink.js';

const NOISE=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}`;
const time={value:0};export const tickFire=()=>{time.value=calm?1:ST.time};
/* q: x along the flame, 0 at the root and 1 at the tip, y across, -1 to 1. z: which flame it is, w: 0 a feather of flame, 1 a glowing core,
   2 carved gold that glows and turns to fire towards the ends, 3 the dark outline of gold, 4 leather round the grip
   uBend: how far the bow is drawn. uForm: how much of it is there, from the middle outwards. uUp: how long the thing is, 0 where it is always whole */
export const dark={value:0};
/* o.lit: every side of the shape takes the light, so that it looks solid */
export const flameM=({wave='.9',lit,...o}={})=>new T.ShaderMaterial({side:T.DoubleSide,defines:lit?{LIT:1}:{},uniforms:{t:time,uNight:dark,uBend:{value:0},uForm:{value:1},uUp:{value:0},uHeat:{value:0},...o},
vertexShader:`attribute vec4 q;uniform float t,uBend,uUp,uForm;varying vec4 f;varying float up;varying vec3 vp;varying vec3 vw;
void main(){vec3 p=position;f=q;
 #ifdef USE_INSTANCING
  f.z+=float(gl_InstanceID)*1.37;
 #endif
 up=0.;if(uUp>0.){up=abs(p.y)/uUp;float k=up*up;p.z-=uBend*17.*k;p.y*=1.-uBend*.075*k;/* still winding itself up */float a=(1.-uForm)*(2.5+4.*up),c=cos(a),s=sin(a);p.xz=mat2(c,s,-s,c)*p.xz*(1.+(1.-uForm)*.8);}
 if(q.w<.5){float w=q.x*q.x;p+=w*vec3(sin(t*9.+f.z*2.1+q.x*3.),.0,cos(t*7.7+f.z*1.7+q.x*3.))*WAVE;}
 vec4 W=vec4(p,1.);
 #ifdef USE_INSTANCING
  W=instanceMatrix*W;
 #endif
 W=modelMatrix*W;vw=W.xyz;W=viewMatrix*W;vp=W.xyz;gl_Position=projectionMatrix*W;}`.replace('WAVE',wave),
fragmentShader:`uniform float t,uUp,uForm,uHeat,uNight;varying vec4 f;varying float up;varying vec3 vp;varying vec3 vw;${NOISE}
void main(){float x=f.x,y=abs(f.y),n=n2(vec2(x*6.-t*4.2,f.y*2.4+f.z*7.)),n1=n2(vec2(x*15.-t*7.,f.y*5.+f.z*3.));vec3 c;
 if(uUp>0.){float e=uForm*1.35-up-.28*n;if(e<0.)discard;if(e<.03&&uForm<.99){gl_FragColor=vec4(1.,.72,.22,1.);
 #include <colorspace_fragment>
 return;}}
 if(f.w>1.5){/* solid things. How far the gold has turned into fire: more towards the ends, and all along when it is drawn */
  float m=smoothstep(.50,.82,up+.30*(n2(vec2(up*16.-t*1.6,f.z*3.+f.y*1.5))-.5)+uHeat*.10);
  if(f.w>2.5&&f.w<3.5){if(gl_FrontFacing)discard;c=mix(vec3(.055,.022,.02),vec3(.45,.05,.01),m);}
  else{vec3 N=normalize(cross(dFdx(vw),dFdy(vw)));vec3 E=normalize(cameraPosition-vw);if(dot(N,E)<0.)N=-N;float d=dot(N,normalize(vec3(.45,.78,.35)));
   if(f.w>3.5){float w=fract(x*7.+f.y*.18);c=d>.1?vec3(.20,.075,.030):vec3(.115,.040,.018);if(w<.16)c*=.42;c*=1.-.45*uNight;}
   else{c=mix(mix(vec3(.60,.24,.022),vec3(.98,.56,.07),smoothstep(.08,.16,d)),vec3(1.,.86,.42),smoothstep(.61,.71,d));/* an engraved line down each side */if(abs(y-.62)<.05&&x>.06&&x<.9)c*=.5;c*=1.-.35*uNight;
    vec3 h=n1>.62?vec3(1.,.93,.56):n1>.34?vec3(1.,.62,.09):vec3(1.,.36,.03);c=mix(c,h,smoothstep(.25,.75,m));/* a warm light creeps down from there */c+=vec3(.30,.09,.0)*smoothstep(.15,.6,up)*(1.-m);}}}
 else if(f.w>.5){c=mix(vec3(1.,.72,.16),vec3(1.,.97,.74),smoothstep(.95,.25,y+.25*n-uHeat*.3));}
 else{float w=mix(.42,1.,smoothstep(0.,.22,x))*(1.-pow(x,2.4));/* licks run up the edge and tear off at the tip */
  float e=w-y-(.10+.42*x)*n*(.55+.45*n1);if(e<0.)discard;
  float k=e*1.15+(1.-x)*.50+uHeat*.22;
  c=e<.055?vec3(.48,.045,.012):k>.96?vec3(1.,.95,.60):k>.66?vec3(1.,.70,.13):k>.38?vec3(1.,.40,.03):vec3(.94,.17,.015);
  #ifdef LIT
  vec3 N=normalize(cross(dFdx(vw),dFdy(vw)));if(dot(N,cameraPosition-vw)<0.)N=-N;if(dot(N,normalize(vec3(.45,.78,.35)))<.42)c*=vec3(.90,.66,.50);if(y<.07&&x<.8)c=vec3(1.,.93,.55);
  #endif
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});

/* ---- shapes for that paint. parts: [geometry with uv along and across, number, core] ---- */
export const shape=parts=>{const p=[],q=[],ix=[];for(const[g,id,core]of parts){const o=p.length/3,a=g.attributes.position,u=g.attributes.uv;for(let i=0;i<a.count;i++){p.push(a.getX(i),a.getY(i),a.getZ(i));q.push(u.getX(i),u.getY(i),id,+core)}for(const i of g.index.array)ix.push(i+o)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,4));g.setIndex(ix);return g};
/* one flame along the points P, w wide to each side, lying across the direction N */
export const lick=(P,w,N,seg=7)=>{const cv=new T.CatmullRomCurve3(P),p=[],u=[],ix=[];for(let i=0;i<=seg;i++){const t=i/seg,o=cv.getPoint(t),s=cv.getTangent(t).cross(N).normalize();for(const j of[-1,0,1]){p.push(o.x+s.x*w*j,o.y+s.y*w*j,o.z+s.z*w*j);u.push(t,j)}if(i<seg)for(const j of[0,1]){const a=i*3+j;ix.push(a,a+1,a+3,a+1,a+4,a+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g};
/* a round bar along the points P, from r0 to r1 thick. Lit from its middle */
export const bar=(P,r0,r1,seg=14,rad=6)=>{const cv=new T.CatmullRomCurve3(P),g=new T.TubeGeometry(cv,seg,1,rad),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<=seg;i++){const o=cv.getPointAt(i/seg),r=mix(r0,r1,i/seg);for(let j=0;j<=rad;j++){const k=i*(rad+1)+j;p.setXYZ(k,o.x+(p.getX(k)-o.x)*r,o.y+(p.getY(k)-o.y)*r,o.z+(p.getZ(k)-o.z)*r);u.setXY(k,i/seg,cos(j/rad*PI*2)*.9)}}return g};

/* a solid thing along the points P, a flat rhomb across: w wide along x, d deep across. kind as in q.w, o: how much larger, for its outline */
export const solid=(P,w,d,kind=2,o=0,seg=12)=>{const cv=new T.CatmullRomCurve3(P),p=[],u=[],ix=[],S=[[1,0],[.55,.75],[-.55,.75],[-1,0],[-.55,-.75],[.55,-.75]],n=S.length;for(let i=0;i<=seg;i++){const t=i/seg,c=cv.getPoint(t),g=cv.getTangent(t),N=new T.Vector3(1,0,0).cross(g).normalize(),a=w(t)+o,b=d(t)+o;if(o&&(i===0||i===seg))c.addScaledVector(g,i?o:-o);S.forEach(([x,y],j)=>{p.push(c.x+x*a,c.y+N.y*y*b,c.z+N.z*y*b);u.push(t,x);if(i<seg){const k=i*n+j,l=i*n+(j+1)%n;ix.push(k,l,k+n,l,l+n,k+n)}})}
 for(const i of[0,seg])for(let j=1;j<n-1;j++)i?ix.push(i*n,i*n+j,i*n+j+1):ix.push(0,j+1,j);
 /* all sides face outwards */let vol=0;for(let i=0;i<ix.length;i+=3){const[a,b,c]=[0,1,2].map(k=>new T.Vector3().fromArray(p,ix[i+k]*3));vol+=a.dot(b.cross(c))}if(vol<0)for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g};

/* ---- the flat pieces ----
   kinds: 0 soft light, 1 spark (long, thin), 2 stretch of a ribbon of fire, 3 a tuft of flame, 4 ring, 5 puff of steam */
const QUADS=1000,pos=new Float32Array(QUADS*12),col=new Float32Array(QUADS*16),uvk=new Float32Array(QUADS*16),g=new T.BufferGeometry();
{const ix=[];for(let i=0;i<QUADS;i++){const a=i*4;ix.push(a,a+1,a+2,a+2,a+1,a+3)}g.setIndex(ix)}
const at=(n,a,s)=>{const b=new T.BufferAttribute(a,s).setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b},pa=at('position',pos,3),ca=at('color',col,4),ua=at('uvk',uvk,4);
/* colours go in multiplied by how solid they are: with none they are pure light */
const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:time},
vertexShader:'attribute vec4 color;attribute vec4 uvk;varying vec4 c;varying vec4 q;void main(){c=color;q=uvk;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
fragmentShader:`uniform float t;varying vec4 c;varying vec4 q;${NOISE}
vec3 enc(vec3 v){return mix(pow(v,vec3(.41666))*1.055-.055,v*12.92,vec3(lessThanEqual(v,vec3(.0031308))));}
void main(){vec2 u=q.xy;float k=q.z,a=c.a,s=1.;vec3 o=c.rgb;
 if(k<.5){float r=length(u);a*=pow(max(0.,1.-r),2.4);s=0.;}
 else if(k<1.5){float r=abs(u.y)+pow(abs(u.x),2.)*.9;if(r>1.)discard;o=mix(o,vec3(1.,.95,.62),step(r,.5));}
 else if(k<2.5){float n=n2(vec2(u.x*9.-t*5.,u.y*2.+q.w*5.)),e=1.-abs(u.y)-.5*n-(1.-a)*1.1;if(e<0.)discard;a=1.;o=e<.10?vec3(.62,.06,.01):e>.52?vec3(1.,.93,.55):e>.30?vec3(1.,.62,.08):vec3(1.,.32,.02);}
 else if(k<3.5){float y=u.y*.5+.5,n=n2(vec2(u.x*2.4+q.w*7.,y*3.-t*5.+q.w*3.)),w=sin(3.1416*pow(clamp(y,0.,1.),.6))*.85,e=w-abs(u.x)-(.1+.7*y)*n-(1.-a);if(e<0.)discard;a=1.;o=e<.07?vec3(.5,.05,.01):e-y*.25>.42?vec3(1.,.94,.56):e-y*.25>.16?vec3(1.,.62,.08):vec3(1.,.30,.02);}
 else if(k<4.5){float r=length(u),n=n2(vec2(atan(u.y,u.x)*3.,t*3.+q.w)),e=.16-abs(r-.80)-.13*n-(1.-a)*.16;if(e<0.)discard;a=1.;o=e<.03?vec3(.62,.07,.01):e>.09?vec3(1.,.93,.56):vec3(1.,.52,.05);}
 else{float r=length(u)+.35*n2(u*2.5+q.w*9.);if(r>.95)discard;o=mix(o,o*.72,step(.70,r));}
 if(a<.004)discard;gl_FragColor=vec4(enc(o)*a,a*s);}`});
const mesh=new T.Mesh(g,fm);mesh.frustumCulled=false;mesh.renderOrder=30;mesh.visible=false;export const fxMesh=mesh;

const C=s=>{const c=new T.Color(s);return[c.r,c.g,c.b]};export const HOT=C('#ffd25a'),WARM=C('#ff7a1e'),DEEP=C('#e2380c'),STEAM=C('#f2f6fa');
let n=0;const q0=V(0,0,0),q1=V(0,0,0),e=V(0,0,0),v=V(0,0,0);
const corner=(i,x,y,z,c,a,ux,uy,k,s)=>{const p=i*3,q=i*4;pos[p]=x;pos[p+1]=y;pos[p+2]=z;col[q]=c[0];col[q+1]=c[1];col[q+2]=c[2];col[q+3]=a;uvk[q]=ux;uvk[q+1]=uy;uvk[q+2]=k;uvk[q+3]=s};
const piece=(p,a,b,c,k,al,s)=>{if(n>=QUADS)return;const i=n++*4;corner(i,p.x-a.x-b.x,p.y-a.y-b.y,p.z-a.z-b.z,c,al,-1,-1,k,s);corner(i+1,p.x+a.x-b.x,p.y+a.y-b.y,p.z+a.z-b.z,c,al,1,-1,k,s);corner(i+2,p.x-a.x+b.x,p.y-a.y+b.y,p.z-a.z+b.z,c,al,-1,1,k,s);corner(i+3,p.x+a.x+b.x,p.y+a.y+b.y,p.z+a.z+b.z,c,al,1,1,k,s)};
/* a round one that faces the eye */
export const spot=(p,r,c,k,al,s=0)=>{const m=cam.matrixWorld.elements;q0.set(m[0]*r,m[1]*r,m[2]*r);q1.set(m[4]*r,m[5]*r,m[6]*r);piece(p,q0,q1,c,k,al,s)};
/* one that lies in the plane of x and y */
export const flat=(p,x,y,c,k,al,s=0)=>piece(p,x,y,c,k,al,s);
/* a tuft of flame that stands upright, or points along d */
const UP=V(0,1,0);export const tuft=(p,w,h,al,s=0,d=UP)=>{q1.copy(d).multiplyScalar(h);q0.crossVectors(d,v.copy(cam.position).sub(p)).normalize().multiplyScalar(w);piece(p,q0,q1,HOT,3,al,s)};
/* one stretch of ribbon from a to b, facing the eye. ua, ub: place along the whole ribbon, ka, kb: how alive it is there */
export const ribbon=(a,b,wa,wb,ua_,ub,ka,kb,s=0)=>{if(n>=QUADS)return;e.copy(b).sub(a).cross(v.copy(cam.position).sub(a)).normalize();const i=n++*4;corner(i,a.x-e.x*wa,a.y-e.y*wa,a.z-e.z*wa,HOT,ka,ua_,-1,2,s);corner(i+1,a.x+e.x*wa,a.y+e.y*wa,a.z+e.z*wa,HOT,ka,ua_,1,2,s);corner(i+2,b.x-e.x*wb,b.y-e.y*wb,b.z-e.z*wb,HOT,kb,ub,-1,2,s);corner(i+3,b.x+e.x*wb,b.y+e.y*wb,b.z+e.z*wb,HOT,kb,ub,1,2,s)};
/* a bright straight line, for the string */
export const line=(a,b,w,al)=>{if(n>=QUADS)return;e.copy(b).sub(a);const l=e.length()/2;e.normalize();q0.copy(e).multiplyScalar(l*1.02);q1.copy(e).cross(v.copy(cam.position).sub(a)).normalize().multiplyScalar(w);v.copy(a).add(b).multiplyScalar(.5);const i=n;piece(v,q0,q1,HOT,1,al,0);/* no pointed ends */if(n>i)for(let j=0;j<4;j++)uvk[(i*4+j)*4]=0};

/* ---- loose sparks ---- */
const BIT=Array.from({length:300},()=>({p:V(0,0,0),v:V(0,0,0),t:9,d:0}));let nb=0;const rnd=(a,b)=>a+(b-a)*Math.random();
/* k: kind, s: size, l: how many times longer than wide, g: how fast it falls (below 0 it rises), r: how much the air slows it */
export const spark=(x,y,z,vx,vy,vz,o)=>{const b=BIT[nb++%BIT.length];b.p.set(x,y,z);b.v.set(vx,vy,vz);Object.assign(b,{t:0,d:.7,k:1,s:.016,l:3,g:-1.2,r:1.8,c:WARM,q:Math.random()*9,wob:1},o)};
/* n sparks in all directions, and along d with the strength f */
export const burst=(p,num,sp,d,f=0,o={})=>{if(calm)num=num/3|0;for(let i=0;i<num;i++){const a=rnd(0,6.283),u=rnd(-1,1),h=Math.sqrt(1-u*u),w=sp*rnd(.3,1);spark(p.x,p.y,p.z,cos(a)*h*w+(d?d.x*f*rnd(.4,1):0),u*w+(d?d.y*f*rnd(.4,1):0),sin(a)*h*w+(d?d.z*f*rnd(.4,1):0),{d:rnd(.35,.95),s:rnd(.010,.022),l:rnd(2,4),c:i%3?WARM:HOT,...o})}};
const X=V(0,0,0),Y=V(0,0,0);
const bits=dt=>{for(const b of BIT){if(b.t>=b.d)continue;b.t+=dt;const E=Math.exp(-dt*b.r),left=max(0,1-b.t/b.d);b.v.multiplyScalar(E);b.v.y-=b.g*dt;b.p.addScaledVector(b.v,dt);b.p.x+=sin(b.t*7+b.q)*dt*.35*b.wob;b.p.z+=cos(b.t*6+b.q)*dt*.35*b.wob;
 if(b.k!==1){spot(b.p,b.s*(b.k===5||b.k===4?mix(.4,1.3,1-left*left):.5+.5*left),b.c,b.k,b.k===0?left:min(1,left*1.6),b.q);continue}
 Y.copy(b.v);const l=Y.length();if(l<.05)Y.set(0,1,0);else Y.divideScalar(l);X.copy(cam.position).sub(b.p).cross(Y).normalize().multiplyScalar((b.near=b.s*min(1,.15+.45*cam.position.distanceTo(b.p)))*min(1,left*2));Y.multiplyScalar(b.near*b.l*min(1.6,.6+l*.12)*min(1,left*2));piece(b.p,Y,X,b.c,1,1,b.q)}};
/* first() at the beginning of a frame, then everybody lays out his pieces, then last() */
export const first=()=>{n=0;cam.updateMatrixWorld();tickFire()};
export const last=dt=>{bits(dt);mesh.visible=n>0;if(!n)return;g.setDrawRange(0,n*6);for(const[a,s]of[[pa,12],[ca,16],[ua,16]]){a.clearUpdateRanges();a.addUpdateRange(0,n*s);a.needsUpdate=true}};
export const clearFire=()=>{for(const b of BIT)b.t=b.d;mesh.visible=false};
