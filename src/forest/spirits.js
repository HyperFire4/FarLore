/* Spirits and light: glowing stags, little floating spirits, fireflies, the soft glow round every lamp and mushroom, and the aurora */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick,V,calm,now} from '../world/palette.js';
import {H,WATER} from '../world/land.js';
import {deep,trail,river,lakeD,SPIRIT,SHRINE,LEDGE,HOLLOW,TRAILS,boxD} from '../world/wild.js';
import {S,U,cam} from '../world/ink.js';
import {C,M4,lathe,fwd} from '../world/kit.js';
import {GLOWS} from './shapes.js';
import {TAU,clearOf} from './flora.js';

const L={t:U.time,g:{value:0},f:{value:S.fog},near:{value:100},far:{value:900},px:{value:1},hh:{value:540},wood:{value:0},night:{value:0},sp:U.spi};
export {L};
const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
/* =============== SOFT GLOW =============== */
let halo,haloM;
/* lights that move get their own set of points: x, y, z of each are written into p every frame */
export const lights=n=>{const G=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(n*3),3),c=new T.BufferAttribute(new Float32Array(n*3),3),q=new T.BufferAttribute(new Float32Array(n*3),3);p.setUsage(T.DynamicDrawUsage);G.setAttribute('position',p);G.setAttribute('color',c);G.setAttribute('q',q);return{G,p,c,q,add:()=>{const o=new T.Points(G,haloM);o.frustumCulled=false;o.renderOrder=5;S.add(o);return o}}};
export const finishGlows=()=>{const n=GLOWS.length,p=new Float32Array(n*3),c=new Float32Array(n*3),q=new Float32Array(n*3);GLOWS.forEach((g,i)=>{p.set(g.slice(0,3),i*3);c.set([g[4].r,g[4].g,g[4].b],i*3);q.set([g[3],g[5],g[6]],i*3)});const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('color',new T.BufferAttribute(c,3));G.setAttribute('q',new T.BufferAttribute(q,3));
 halo=new T.Points(G,haloM=new T.ShaderMaterial({...add,uniforms:{t:L.t,g:L.g,sp:L.sp,near:L.near,far:L.far,hh:L.hh},vertexShader:`attribute vec3 color,q;uniform float t,g,near,far,hh,sp;varying vec3 c;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float d=-m.z,r=q.x;gl_PointSize=min(hh*1.05,r*projectionMatrix[1][1]*hh/max(d,.1));
  float tw=mix(1.,.45+.55*sin(t*1.7+position.x*3.+position.z*5.),q.z);c=color*q.y*g*tw*smoothstep(r*.55,r*1.7,d)*mix(1.,.30,smoothstep(near,far,d));c*=mix(sp,1.,step(color.b,color.r));if(gl_PointSize<1.2)c*=0.;m.z+=min(r*.55,d*.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);vec4 b=projectionMatrix*m;gl_Position.z=b.z/b.w*gl_Position.w;}`,
  fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.,a=max(0.,1.-d);gl_FragColor=vec4(c*(a*a*.75+.5*pow(a,5.)),1.);\n#include <colorspace_fragment>\n}'}));halo.frustumCulled=false;halo.renderOrder=5;S.add(halo)};

/* =============== FIREFLIES: a small cloud that is always round the camera =============== */
{const n=420,W=64,p=new Float32Array(n*3),q=new Float32Array(n*3);for(let i=0;i<n;i++){p.set([rnd()*W,rnd()*20,rnd()*W],i*3);q.set([rnd()*6.28,.4+rnd(),rnd()],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('q',new T.BufferAttribute(q,3));
 const m=new T.Points(g,new T.ShaderMaterial({...add,uniforms:{t:L.t,wood:L.wood,hh:L.hh,o:{value:cam.position}},vertexShader:`attribute vec3 q;uniform float t,wood,hh;uniform vec3 o;varying vec3 c;void main(){vec3 p=position;p.x+=sin(t*.31*q.y+q.x)*3.;p.z+=cos(t*.27*q.y+q.x*2.)*3.;p.y+=sin(t*.5*q.y+q.x*3.)*1.5;vec3 b=o-vec3(${W/2}.,7.,${W/2}.);p=mod(p-b,vec3(${W}.,20.,${W}.))+b;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z,k=.5+.5*sin(t*(1.+q.y)+q.x*7.);c=(q.z<.5?vec3(.35,1.,.92):q.z<.78?vec3(1.,.78,.30):vec3(.72,.45,1.))*k*wood*smoothstep(1.,4.,d)*(1.-smoothstep(24.,34.,d));gl_PointSize=min(40.,(.09+.11*q.z)*projectionMatrix[1][1]*hh/max(d,.1));gl_Position=projectionMatrix*v;}`,
  fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(step(d,.34)*.9+max(0.,1.-d)*.4),1.);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=6;m.onBeforeRender=()=>{};S.add(m);L.fly=m}

/* =============== AURORA =============== */
{const p=[],u=[],e=[],ix=[],N=60;for(const[r,y,h,a0,a1,k]of[[560,250,250,-2.55,-.15,0],[700,300,300,-3.0,-1.1,1],[640,330,220,-1.7,.5,2]]){const o=p.length/3;for(let i=0;i<=N;i++){const t=i/N,a=mix(a0,a1,t),R=r+60*sin(t*9+k)+30*sin(t*21);for(const v of[0,1]){p.push(SPIRIT.x+150+cos(a)*R,y+h*v+30*sin(t*6+k*2),SPIRIT.z+60+sin(a)*R);u.push(t*8+k*3.7,v);e.push(sin(t*PI)**.7)}if(i<N){const j=o+i*2;ix.push(j,j+2,j+1,j+1,j+2,j+3)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('e',new T.Float32BufferAttribute(e,1));g.setIndex(ix);
 L.sky=new T.Mesh(g,new T.ShaderMaterial({...add,side:T.DoubleSide,uniforms:{t:L.t,k:L.night},vertexShader:'attribute float e;varying float f;varying vec2 u;void main(){u=uv;f=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t,k;varying float f;varying vec2 u;void main(){float x=u.x+.25*sin(u.x*1.3+t*.09)+.1*sin(u.x*4.1-t*.13),a=.5+.5*sin(x*3.1+t*.05),b=.5+.5*sin(x*23.+2.*sin(x*5.)),c=.5+.5*sin(x*61.-t*.4);float y=u.y,s=smoothstep(0.,.10,y)*pow(1.-y,1.6)*(.35+.65*a*a)*(.55+.3*b+.15*c);vec3 q=mix(vec3(.06,.90,.45),mix(vec3(.12,.55,.95),vec3(.62,.18,.95),smoothstep(.35,.9,y)),smoothstep(.22,.75,y));gl_FragColor=vec4(q*s*k*f,1.);\n#include <colorspace_fragment>\n}`}));L.sky.frustumCulled=false;L.sky.renderOrder=1;S.add(L.sky)}

/* =============== SPIRIT BODIES: clear in the middle, bright at the edge =============== */
export const ghost=(vert,frag,uni={})=>{const u={t:L.t,near:L.near,far:L.far,k:L.g,sp:L.sp,...uni},vs=`attribute vec4 q;uniform float t;varying vec3 n,e,w;varying float vt;${vert}`;const m=new T.ShaderMaterial({transparent:true,uniforms:u,vertexShader:vs,fragmentShader:`uniform float t,near,far,k,sp;varying vec3 n,e,w;varying float vt;void main(){float d=length(e),f=1.-abs(dot(normalize(n),normalize(e)));vec3 a=mix(vec3(.03,.42,.72),vec3(.55,.80,.95),vt),b=mix(vec3(.35,1.,1.),vec3(1.,.97,.86),vt);float s=smoothstep(.18,.85,f),l=.5+.5*sin(w.y*7.-t*1.6+sin(w.x*3.+w.z*2.));vec3 c=mix(a,b,s)+b*.22*l*(1.-s);float o=mix(.52+.30*vt,.98,s);${frag}o*=sp*(1.-smoothstep(near*.8,far*.62,d));gl_FragColor=vec4(c*mix(.8,1.12,min(1.,k)),o);\n#include <colorspace_fragment>\n}`});
 const z=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false});return[z,m]};
export const crowd=(g,n,[z,m])=>{const q=new T.InstancedBufferAttribute(new Float32Array(n*4),4);q.setUsage(T.DynamicDrawUsage);g.setAttribute('q',q);const A=new T.InstancedMesh(g,z,n),B=new T.InstancedMesh(g,m,n);B.instanceMatrix=A.instanceMatrix;A.instanceMatrix.setUsage(T.DynamicDrawUsage);for(const o of[A,B])o.frustumCulled=false;A.renderOrder=2;B.renderOrder=3;const G=new T.Group();G.add(A,B);S.add(G);return{A,B,G,q}};

/* ---- stags. q: step phase, how fast it walks, how low the head is, whiteness ---- */
const STAGV=`mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){vec3 p=position,m=normal;float fr=step(0.,p.z),L=q.x+(p.x>0.?0.:3.1416)+fr*1.35;
 float hi=fr>.5?1.12:1.10,pz=fr>.5?.47:-.48,wt=smoothstep(hi+.06,hi-.30,p.y)*step(p.y,hi+.1)*step(abs(p.z-pz),.42),A=sin(L)*.46*q.y*wt;
 float kn=fr>.5?.52:.58,kz=fr>.5?.50:-.65,b=smoothstep(kn+.05,kn-.06,p.y)*wt,B=max(0.,cos(L))*.95*q.y*b*(fr>.5?-1.:1.);
 vec2 y=p.zy-vec2(kz,kn);y=R(B)*y;p.zy=y+vec2(kz,kn);m.zy=R(B)*m.zy;y=p.zy-vec2(pz,hi);y=R(A)*y;p.zy=y+vec2(pz,hi);m.zy=R(A)*m.zy;
 float N=smoothstep(.58,1.0,p.z+max(0.,p.y-1.45)*1.1)*step(1.2,p.y),H=-q.z*1.42*N;y=p.zy-vec2(.55,1.35);y=R(H)*y;p.zy=y+vec2(.55,1.35);m.zy=R(H)*m.zy;float M=smoothstep(2.0,2.12,position.y)+smoothstep(1.08,1.2,position.z)*step(1.8,position.y);
 float tl=smoothstep(-.80,-.9,position.z);p.x+=tl*.06*sin(t*3.+q.x);p.y+=abs(sin(q.x))*.05*q.y;
 vec4 W=modelMatrix*instanceMatrix*vec4(p,1.);w=position;gl_Position=projectionMatrix*viewMatrix*W;n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*m);e=(viewMatrix*W).xyz;vt=q.w;}`;
const HERD=[[LEDGE.x-15,LEDGE.z-7,4,1.15],[LEDGE.x-4,LEDGE.z+7,6,1.05],[-452,-300,26,1.2],[-486,-352,22,1.05],[-470,-440,26,1.1],[-556,-300,22,1.15],[-570,-520,18,1.3],[-540,-566,20,1.1],[-400,-640,30,1.1],[-230,-660,30,1.05],[120,-690,26,1.1],[330,-600,30,1.15],[HOLLOW.x-20,HOLLOW.z+14,24,1.05],[HOLLOW.x+18,HOLLOW.z+30,24,1.15],[404,-180,28,1.1],[418,-60,30,1.05],[-360,-90,20,1.1],[SHRINE.x+3,SHRINE.z+17,7,1.75]].map(([x,z,r,s],i)=>({hx:x,hz:z,r,s,x:x+rr(-4,4),z:z+rr(-4,4),a:rnd()*TAU,v:0,ph:rnd()*6,hd:0,st:0,w:rr(1,6),tx:x,tz:z,i,white:i===17?1:0}));
let stags=null;const dry=(x,z)=>WATER(x,z)<H(x,z)+.1&&trail(x,z)>-9;
{const g0=new T.Group();S.add(g0);fetch(new URL('./stag.bin',import.meta.url)).then(r=>{if(!r.ok)throw new Error('stag '+r.status);return r.arrayBuffer()}).then(b=>{const[n,m]=new Uint32Array(b,0,2),p=Float32Array.from(new Int16Array(b,8,n*3),v=>v/8000),q=Float32Array.from(new Int8Array(b,8+n*6,n*3),v=>v/127),o=8+n*9+((4-n*9%4)%4),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setIndex(new T.BufferAttribute(new Uint16Array(b,o,m*3),1));
  const s=crowd(g,HERD.length,ghost(STAGV,'')); S.remove(s.G);g0.add(s.G);stags=s}).catch(e=>console.warn('no stags',e.message))}
const turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k;
/* close enough, and in front of the camera */
export const seen=(x,y,z,far,r)=>{const c=cam.position,dx=x-c.x,dy=y-c.y,dz=z-c.z,d=hypot(dx,dy,dz);return d<far&&(d<r*3||dx*fwd.x+dy*fwd.y+dz*fwd.z>d*.42-r)};
const moveStags=dt=>{let near=0,ns=0;HERD.forEach((o,i)=>{const dx=o.x-P.x,dz=o.z-P.z,d=hypot(dx,dz);if(d<420){near=1;o.w-=dt;const scare=!o.white&&d<5.5&&P.v>4;if(scare&&o.st!==2){o.st=2;o.w=rr(2,3.2);const a=atan2(dx,dz)+rr(-.6,.6);o.tx=o.x+sin(a)*22;o.tz=o.z+cos(a)*22}
   if(o.w<0){o.st=o.st===1?(rnd()<.6?3:0):1;o.w=o.st===1?rr(4,9):rr(3,9);if(o.st===1){const a=rnd()*TAU,r=Math.sqrt(rnd())*o.r;o.tx=o.hx+cos(a)*r;o.tz=o.hz+sin(a)*r}}
   const go=o.st===1||o.st===2,to=hypot(o.tx-o.x,o.tz-o.z);let v=go&&to>1.2&&!calm?(o.st===2?6.2:1.25):0;if(v){o.a=turn(o.a,atan2(o.tx-o.x,o.tz-o.z),min(1,dt*(o.st===2?6:1.8)));const X=o.x+sin(o.a)*v*dt,Z=o.z+cos(o.a)*v*dt;if(dry(X+sin(o.a),Z+cos(o.a))&&abs(H(X+sin(o.a),Z+cos(o.a))-H(X,Z))<1.1){o.x=X;o.z=Z}else{v=0;o.w=0;o.st=1}}else if(d<16&&!o.white&&o.st!==3)o.a=turn(o.a,atan2(-dx,-dz),min(1,dt*.7));else if(o.white&&d<34)o.a=turn(o.a,atan2(-dx,-dz),min(1,dt));
   o.v+=(v-o.v)*min(1,dt*4);o.ph+=dt*o.v*(o.v>3?1.9:3.1)/o.s;const h=o.st===3&&d>9?1:o.white&&d<9?.42:d<16?0:.06;o.hd+=(h-o.hd)*min(1,dt*1.6)}
  if(stags&&d<330&&seen(o.x,H(o.x,o.z)+2,o.z,170,4)){const i=ns++;stags.q.setXYZW(i,o.ph,min(1,o.v*.72),o.hd+.02*sin(ST.time*.7+o.i),o.white);const sx=sin(o.a),cz=cos(o.a),y=H(o.x,o.z),t=Math.atan2(H(o.x+sx,o.z+cz)-H(o.x-sx,o.z-cz),2);stags.A.setMatrixAt(i,M4(o.x,y,o.z,[o.s,o.s,o.s],[-t*.6,o.a,0]))}});
 if(stags){stags.G.visible=!!(near&&ns);stags.A.count=stags.B.count=ns;stags.A.instanceMatrix.needsUpdate=stags.q.needsUpdate=true}};

/* ---- little spirits. q: phase, tilt, blink, whiteness ---- */
const WISPV=`void main(){vec3 p=position,m=normal;float d=max(0.,-p.y);p.x+=sin(t*2.6+q.x+d*4.5)*d*d*.42;p.z+=cos(t*2.1+q.x+d*3.7)*d*d*.34-d*.22;w=position;vec4 W=modelMatrix*instanceMatrix*vec4(p,1.);gl_Position=projectionMatrix*viewMatrix*W;n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*m);e=(viewMatrix*W).xyz;vt=q.w;}`;
const wispG=(()=>{const g=lathe([[0,-1.25],[.03,-1.05],[.09,-.75],[.16,-.48],[.17,-.34],[.15,-.24],[.27,-.10],[.335,.10],[.31,.28],[.20,.43],[.10,.52],[.07,.62],[.02,.80],[0,.82]],14),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=max(0,y-.42);p.setZ(i,p.getZ(i)-k*k*1.5);p.setX(i,p.getX(i)+k*.12)}
 /* two small arms */
 const parts=[g];for(const s of[-1,1]){const a=lathe([[0,-.24],[.03,-.17],[.045,-.05],[.02,.06],[0,.07]],6).applyMatrix4(M4(s*.21,-.40,.05,[1,1,1],[0,0,s*.75]));parts.push(a)}let n=0;for(const q of parts)n+=(q.toNonIndexed().attributes.position.count);const P0=new Float32Array(n*3),N0=new Float32Array(n*3);n=0;for(const q of parts){const h=q.toNonIndexed();P0.set(h.attributes.position.array,n);N0.set(h.attributes.normal.array,n);n+=h.attributes.position.array.length}const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P0,3));o.setAttribute('normal',new T.BufferAttribute(N0,3));return o})();
const line=TRAILS.slice(1).flat(),WISPS=[];
for(let i=0;i<78;i++){let x,z,k=0;do{const p=pick(line),a=rnd()*TAU,r=rr(3,13);x=p[0]+cos(a)*r;z=p[1]+sin(a)*r}while(deep(x,z)<.35&&k++<60);WISPS.push({x,z,X:x,Z:z,y:0,s:rr(.62,1.05),ph:rnd()*20,h:rr(1.2,3.4),a:rnd()*6,pal:i<2?i+1:0})}
for(const[x,z,h]of[[LEDGE.x-13,LEDGE.z-8,2],[LEDGE.x-8,LEDGE.z+9,1.7],[LEDGE.x+2,LEDGE.z-13,2.4],[LEDGE.x-15,LEDGE.z+2,1.5]])WISPS.push({x,z,X:x,Z:z,y:0,s:1,ph:rnd()*20,h,a:0,pal:0});
const wisps=crowd(wispG,WISPS.length,ghost(WISPV,'if(w.z>.12&&w.y>-.02){float x=abs(w.x),q=length(vec2((x-.115)*1.25,w.y-.13));if(q<.062){c=vec3(.01,.06,.14);o=.95;}}'));
const moveWisps=dt=>{let n=0;const t=ST.time,w=L.wood.value;WISPS.forEach((o,i)=>{let hx=o.X,hz=o.Z,k=.5,h=o.h;if(o.pal){/* two of them keep you company in the forest */if(w<.3){o.x=P.x;o.z=P.z;o.on=0}else{const a=P.a+(o.pal>1?2.2:-2.0)+.5*sin(t*.4+o.ph);hx=P.x+sin(a)*1.9;hz=P.z+cos(a)*1.9;k=2.6;h=1.75;if(hypot(o.x-P.x,o.z-P.z)>30){o.x=hx;o.z=hz}o.on=min(1,(o.on||0)+dt)}}
  const tx=hx+sin(t*.23+o.ph)*2.2*(o.pal?.2:1),tz=hz+cos(t*.19+o.ph*2)*2.2*(o.pal?.2:1),e=1-Math.exp(-dt*k);const px=o.x,pz=o.z;o.x+=(tx-o.x)*e;o.z+=(tz-o.z)*e;const g=o.pal?P.y:max(H(o.x,o.z),WATER(o.x,o.z));o.y+=((g+h+.28*sin(t*1.1+o.ph))-o.y)*(o.y?1-Math.exp(-dt*4):1);const d=hypot(P.x-o.x,P.z-o.z),v=hypot(o.x-px,o.z-pz)/max(dt,1e-3),b=o.pal&&v>1?atan2(o.x-px,o.z-pz):d<22?atan2(P.x-o.x,P.z-o.z):o.ph+t*.2;o.a=turn(o.a,b,min(1,dt*3));const s=o.pal?o.s*(o.on||0)*.62:o.s;if(s<.05||!seen(o.x,o.y,o.z,125,1.5))return;const j=n++;wisps.q.setXYZW(j,o.ph,0,0,i%5===4?.8:0);wisps.A.setMatrixAt(j,M4(o.x,o.y,o.z,[s,s,s],[o.pal?min(.5,v*.06):.08*sin(t+o.ph),o.a,.12*sin(t*.9+o.ph)]))});wisps.A.count=wisps.B.count=n;wisps.G.visible=n>0;wisps.A.instanceMatrix.needsUpdate=wisps.q.needsUpdate=true};

/* =============== EVERY FRAME =============== */
export const moveSpirits=(dt,c)=>{const w=deep(c.x,c.z);const sp=U.spi.value;L.wood.value+=(w*sp-L.wood.value)*(1-Math.exp(-dt*2));L.g.value=max(0,now.glow-.12)*mix(.26,.47,now.night);L.near.value=now.near;L.far.value=now.far;L.hh.value=U.res.value.y;L.night.value=ss(.55,1,now.night)*.40;halo.visible=!ST.dim;L.sky.visible=L.night.value>.01;L.fly.visible=L.wood.value>.02;
 const e=boxD(c.x,c.z);if(sp>.03&&(e>-160||hypot(c.x-P.x,c.z-P.z)>200)){moveStags(dt);moveWisps(dt)}else{wisps.G.visible=false;if(stags)stags.G.visible=false}};
