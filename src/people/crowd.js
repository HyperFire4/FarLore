/* The crowd: draws all townspeople in a handful of goes, and lets each of them live a little.
   Near ones are fine, those further off are simpler, and far away a few hundred triangles are enough. */
import * as T from 'three';
import {PI,sin,cos,min,max,hypot,atan2,ss} from '../world/palette.js';
import {mat,inkM,cam,wear,S,sun} from '../world/ink.js';
import {inkH,HS} from '../world/hero.js';
import {P,ST} from '../world/state.js';
import {fwd,view} from '../world/kit.js';
import {shadeOnly,shaded} from '../world/instancing.js';
import {bake,NB,BONE} from './pose.js';
import {make,PART} from './body.js';
import {faces} from './faces.js';

/* most people drawn at each distance, and where that distance ends, in metres */
const DAY=[{n:4,d:8},{n:16,d:34},{n:80,d:170}],/* in the dark nobody sees that fine */WORKS=[{n:3,d:6},{n:10,d:24},{n:44,d:95}],DARK=[{n:4,d:7},{n:16,d:28},{n:46,d:100}],MAX=760;let LOD=DAY;
let B=null,META=null;
/* one row a person: the colours of the slots */
const COLS=8,pal=new Float32Array(COLS*MAX*4),palT=new T.DataTexture(pal,COLS,MAX,T.RGBAFormat,T.FloatType);
const UN={pTex:{value:null},pPal:{value:palT},pFace:{value:null}};
/* bends a body into its pose. aA: row, next row, how far between, height of the row it fades from or -1.  aB: that fade, look sideways, look up, size of the head.  aC: which pieces, person, face */
const HEAD=`attribute vec4 pBone,pWt,pInfo;attribute vec4 aA,aB,aC;uniform highp sampler2D pTex;
mat4 pRow(int b,int r){return mat4(texelFetch(pTex,ivec2(b*3,r),0),texelFetch(pTex,ivec2(b*3+1,r),0),texelFetch(pTex,ivec2(b*3+2,r),0),vec4(0.,0.,0.,1.));}
mat4 pBn(float b){int i=int(b+.5);mat4 m=pRow(i,int(aA.x))*(1.-aA.z)+pRow(i,int(aA.y))*aA.z;if(aA.w>=0.)m=mix(1.-aB.x,0.,0.)*m+aB.x*pRow(i,int(aA.w));return m;}
vec3 pPos,pNor;
void pose(vec3 p,vec3 n){int bit=int(pInfo.y+.5);if(bit>0&&(bit<16?(int(aC.x)>>bit)&1:(int(aC.w)>>(bit-16))&1)==0){pPos=vec3(0.,-9.,0.);pNor=vec3(0.,1.,0.);return;}
 mat4 m=pBn(pBone.x)*pWt.x;if(pWt.y>.002)m+=pBn(pBone.y)*pWt.y;
#ifdef FINE
 if(pWt.z>.002)m+=pBn(pBone.z)*pWt.z;if(pWt.w>.002)m+=pBn(pBone.w)*pWt.w;float s=dot(pWt,vec4(1.));
#else
 float s=pWt.x+pWt.y;
#endif
 pPos=(vec4(p,1.)*m).xyz/s;pNor=normalize((vec4(n,0.)*m).xyz);
 /* the head turns to look, and is larger on children */
 float h=pInfo.z/255.;if(h>.01){vec3 o=(vec4(${['x','y','z'].map((_,i)=>[0,156,-3][i]+'.').join()},1.)*pBn(${BONE.Head}.)).xyz;float a=aB.y*h,b=aB.z*h,c=cos(a),d=sin(a),e=cos(b),f=sin(b);mat3 r=mat3(c,0.,-d,0.,1.,0.,d,0.,c)*mat3(1.,0.,0.,0.,e,f,0.,-f,e);pPos=o+r*(pPos-o)*mix(1.,aB.w,h);pNor=r*pNor;}
 pPos*=${HS};}
`;
const dress=(m,fine,o)=>{const q=m.clone(),old=m.onBeforeCompile;q.onBeforeCompile=s=>{old?.call(q,s);Object.assign(s.uniforms,UN);o(s);s.vertexShader=HEAD+s.vertexShader};q.customProgramCacheKey=()=>'people'+m.type+fine;return q};
const paint=(fine,kinds=[0])=>{const q=wear(dress(mat,fine,s=>{s.vertexShader='varying vec3 vP;varying vec4 vSlot;uniform sampler2D pPal;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','pose(position,normal);vec3 objectNormal=pNor;').replace('#include <begin_vertex>','vec3 transformed=pPos;').replace('wn=normal;','wn=pNor;').replace('(normal/vec3(','(pNor/vec3(')
  .replace('#include <color_vertex>','#include <color_vertex>\n vSlot=vec4(uv,aC.z,0.);{int k=int(pInfo.x+.5);if(k>0)vColor.rgb*=texelFetch(pPal,ivec2(k==7?1:k,int(aC.y+.5)),0).rgb;}');
  s.fragmentShader='uniform sampler2D pFace;varying vec4 vSlot;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n if(vSlot.x>-1.){vec4 f=texture2D(pFace,vec2((clamp(vSlot.x,.02,.98)+mod(vSlot.z,8.))/8.,(clamp(vSlot.y,.01,.99)+2.-floor(vSlot.z/8.))/3.));diffuseColor.rgb=mix(diffuseColor.rgb,f.rgb,f.a);}')}),kinds);if(fine)q.defines={...q.defines,FINE:1};return q};
const line=fine=>{const q=wear(dress(inkH,fine,s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','pose(position,normal);vec3 transformed=pPos;').replace('vec3 nn=normal;','vec3 nn=pNor;')}));q.color=inkH.color;if(fine)q.defines={...q.defines,FINE:1};return q};
const depth=()=>{const q=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),r=dress(q,0,s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','pose(position,normal);vec3 transformed=pPos;')});return r};

/* ---- the drawing lists ---- */
let D=[];
export const ready=()=>!!B;
/* night: the clothes of the city without a day */
export const build=(night=false)=>{if(!B){B=bake();META=B.M;UN.pTex.value=B.t;UN.pFace.value=faces()}D=[];LOD=night==='clock'?WORKS:night?DARK:DAY;const M=night?[paint(1,[0,5]),paint(0,[0,5])]:[paint(1),paint(0)],I=[line(1),line(0)],Z=depth();
 for(const sex of['m','w'])LOD.forEach((L,l)=>{const G=make(sex,2-l,night),d={sex,l,n:0,a:{}};const im=(g,m)=>{const i=new T.InstancedMesh(g,m,L.n);i.frustumCulled=false;i.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(i);return i};
  for(const k of['aA','aB','aC']){const b=d.a[k]=new T.InstancedBufferAttribute(new Float32Array(L.n*4),4);b.setUsage(T.DynamicDrawUsage);G.g.setAttribute(k,b);G.h.setAttribute(k,b)}
  d.m=im(G.g,M[l?1:0]);d.tris=G.tris;/* far away the line is thinner than a pixel */if(l<2){d.i=im(G.h,I[l]);d.i.instanceMatrix=d.m.instanceMatrix}if(l<(night?1:2)){d.m.castShadow=true;d.m.customDepthMaterial=Z;shadeOnly(d.m)}d.m.receiveShadow=l<2;D.push(d)});
 return D.map(d=>[d.sex,d.l,d.tris])};
export const stats=()=>D.map(d=>[d.sex,d.l,d.n]);

/* ---- people ---- */
export const FOLK=[];const c=new T.Color(),CSLOT={skin:1,hair:2,ca:3,cb:4,cc:5,legs:6};
/* put a piece on, or take it off. The numbers are kept in two halves, sixteen to thirty-nine in the second */
export const don=(p,w,on)=>{const n=PART[w],k=n<16?'lo':'hi',b=1<<(n<16?n:n-16);p[k]=on?p[k]|b:p[k]&~b};
/* o: sex, x, y, z, a (which way they face), wear: list of pieces, colours by slot, face 0 to 7, size, stout, head, move */
export const person=o=>{const i=FOLK.length,p={i,a:0,size:1,stout:1,head:1,face:0,t:(i*37%101)/101*8,look:0,up:0,wl:0,wu:0,old:-1,fade:0,mv:'idle',v:0,blink:(i*13%29)/7,say:0,...o};p.lo=p.hi=0;if(o.sex==='m'&&!o.wear.includes('robe'))for(const w of['hem','legs'])don(p,w,true);for(const w of o.wear)don(p,w,true);for(let k=0;k<COLS;k++)pal.set([1,1,1,1],(i*COLS+k)*4);for(const k in CSLOT)if(o[k]){c.set(o[k]);pal.set([c.r,c.g,c.b,1],(i*COLS+CSLOT[k])*4)}palT.needsUpdate=true;FOLK.push(p);return p};
/* every place has a crowd of its own. Only one is out at a time: take keeps what it is made of, give brings it back */
export const take=()=>({D,LOD,folk:FOLK.slice(),pal:pal.slice()});
export const give=c=>{D=c?.D??[];LOD=c?.LOD??DAY;FOLK.length=0;if(c){FOLK.push(...c.folk);pal.set(c.pal)}palT.needsUpdate=true};
/* go over to another movement. The old pose fades out */
export const play=(p,mv,o={})=>{if(p.mv===mv&&!o.anew)return;const m=META[p.mv];p.old=m.row+(p.t*m.fps|0)%m.n;p.fade=1;p.fs=1/(o.over??.28);p.mv=mv;p.once=o.once??null;p.t=o.t??(o.once?0:p.t%3)};
/* v: how fast someone walks. Steps are as long as the way they cover */
const mx=new T.Matrix4(),e=mx.elements;
const life=(p,dt)=>{const m=META[p.mv];p.t+=dt*(m.stride?p.v/(m.stride*p.size):1);if(p.fade>0)p.fade=max(0,p.fade-dt*p.fs);if(p.once&&p.t*m.fps>=m.n-2){const n=p.once;play(p,n,{over:.3})}
 const k=1-Math.exp(-dt*5);p.look+=(p.wl-p.look)*k;p.up+=(p.wu-p.up)*k;p.blink-=dt;if(p.blink<-.12)p.blink=2+((p.i*7+p.t*10)%30)/9;if(p.say>0)p.say-=dt};
const write=(d,p,i)=>{const s=p.size,w=s*p.stout,c=cos(p.a),n=sin(p.a),M=d.m.instanceMatrix.array,o=i*16;M[o]=c*w;M[o+1]=0;M[o+2]=-n*w;M[o+3]=0;M[o+4]=0;M[o+5]=s;M[o+6]=M[o+7]=0;M[o+8]=n*w;M[o+9]=0;M[o+10]=c*w;M[o+11]=0;M[o+12]=p.x;M[o+13]=p.y;M[o+14]=p.z;M[o+15]=1;
 const m=META[p.mv],f=p.once?min(m.n-1.01,p.t*m.fps):(p.t*m.fps)%m.n,a=Math.floor(f);d.a.aA.array.set([m.row+a+.1,m.row+(p.once?min(m.n-1,a+1):(a+1)%m.n)+.1,f-a,p.fade>0?p.old+.1:-1],i*4);d.a.aB.array.set([p.fade>0?p.fade*p.fade*(3-2*p.fade):0,p.look,p.up,p.head],i*4);
 d.a.aC.array.set([p.lo,p.i,p.face+(p.blink<0?8:p.say>0&&sin(p.say*21)+sin(p.say*13)>.1?16:0),p.hi],i*4)};
const near=[];
export const draw=dt=>{if(!B)return;const c=cam.position;near.length=0;for(const p of FOLK){if(p.hid)continue;const dx=p.x-c.x,dy=p.y+1-c.y,dz=p.z-c.z,d=hypot(dx,dy,dz);life(p,dt);if(d>LOD[2].d||d>9&&dx*fwd.x+dy*fwd.y+dz*fwd.z<d*view.k-3)continue;p.d=d;near.push(p)}near.sort((a,b)=>a.d-b.d);
 for(const d of D)d.n=0;for(const p of near){let l=p.d<LOD[0].d?0:p.d<LOD[1].d?1:2;const k=p.sex==='w'?3:0;while(l<3&&D[k+l].n>=LOD[l].n)l++;if(l>2)continue;const d=D[k+l];write(d,p,d.n++)}
 for(const d of D){d.m.count=d.n;d.m.visible=d.n>0;if(d.i){d.i.count=d.n;d.i.visible=d.n>0}if(!d.n)continue;d.m.instanceMatrix.needsUpdate=true;for(const k in d.a)d.a[k].needsUpdate=true}};
