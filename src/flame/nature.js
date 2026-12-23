/* The ground, the sea, lava, fire, smoke and trees of the Flame Kingdom */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,calm,rnd,rr,pick,V,now} from '../world/palette.js';
import {S,mat,inkM,cam} from '../world/ink.js';
import {C,M4,tag,put,box,cyl,lathe,tube,lump,clump,ns,soft} from '../world/kit.js';
import {chunk} from '../world/blocks.js';
import {mkVar,place} from '../world/instancing.js';
import {lamps,solid,obbs} from '../world/solids.js';
import {GR,H,RIVERS,VOL,paved,ash,river,lava} from './land.js';
import {TAU,LEAF,ST1,ST2,ST3,GOLD,GOLD2,DARK,bush} from './kit.js';

/* ---- ground, in tiles ---- */
export const drawGround=()=>{const{nx,nz,s,h}=GR,N=51,at=(i,j)=>h[min(nz-1,max(0,j))*nx+min(nx-1,max(0,i))],c1=C('#e2a62e'),c2=C('#c98f26'),c3=C('#9fae34'),dk=C('#4b3440'),sand=C('#ffe2a0'),q=new T.Color();
 for(let J=0;J<nz-1;J+=N)for(let I=0;I<nx-1;I+=N){const w=min(N,nx-1-I),d=min(N,nz-1-J),p=[],n=[],u=[],cc=[],ix=[];let hi=-99;
  for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){const a=I+i,b=J+j,x=GR.x+a*s,z=GR.z+b*s,y=at(a,b),v=V(at(a-1,b)-at(a+1,b),2*s,at(a,b-1)-at(a,b+1)).normalize(),A=ash(x,z);hi=max(hi,y);p.push(x,y,z);n.push(v.x,v.y,v.z);u.push(paved(x,z),A);
   q.copy(c1).lerp(c3,ss(-.5,.7,sin(x*.021+1)*cos(z*.024)+.3*sin(x*.06+z*.05))).lerp(c2,ss(.3,.9,sin(x*.05)*sin(z*.043)));if(y<4)q.lerp(sand,1-ss(1.5,4,y));q.lerp(dk,A);cc.push(q.r,q.g,q.b);
   if(i<w&&j<d){const k=j*(w+1)+i,l=k+w+1;ix.push(k,l,k+1,l,l+1,k+1)}}
  if(hi<-8)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);tag(g,c1,4);g.setAttribute('color',new T.Float32BufferAttribute(cc,3));const m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m)}};
export const drawSea=()=>{const g=new T.RingGeometry(300,2900,72,3).rotateX(-PI/2);tag(g,C('#22a7b8'),13);const m=new T.Mesh(g,mat);m.position.set(0,0,-560);S.add(m);
 /* a bright line of surf round the island comes from the land shelf just under the surface */};

/* drops thrown up where lava lands. The graphics card moves them, so they cost no time in the game loop */
const SPL=[];export const splash=(x,y,z,w,dir)=>{const n=max(4,min(14,Math.round(w*1.6)));for(let i=0;i<n;i++)SPL.push([x,y,z,w,dir,rnd(),rnd()])};
export const drawSplash=()=>{const n=SPL.length,g0=new T.IcosahedronGeometry(1,1),mk=ow=>{const g=new T.InstancedBufferGeometry();g.index=g0.index;g.setAttribute('position',g0.attributes.position);g.setAttribute('normal',g0.attributes.normal);g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(SPL.flatMap(e=>e.slice(0,4))),4));g.setAttribute('e',new T.InstancedBufferAttribute(new Float32Array(SPL.flatMap(e=>e.slice(4))),3));g.instanceCount=n;
  const m=new T.Mesh(g,new T.ShaderMaterial({side:ow?T.BackSide:T.FrontSide,uniforms:{...fu,ow:{value:ow}},vertexShader:`uniform float t,ow;uniform vec2 res;attribute vec4 o;attribute vec3 e;varying float d,k;
void main(){float T=t*(.62+.35*e.z)+e.y,c=fract(T),i=floor(T),r=fract(sin(i*12.99+e.y*78.2+e.z*37.7)*43758.5),r2=fract(r*57.3),s=(.16+.30*r2)*min(1.6,.6+o.w*.09)*smoothstep(0.,.1,c)*(1.-c*c);
 vec3 f=vec3(sin(e.x),0.,cos(e.x)),l=vec3(f.z,0.,-f.x),p=o.xyz+l*((r-.5)*o.w*(1.+c*.5))+f*c*(.6+2.4*r2);p.y+=(3.2+4.4*r)*c*(1.05-c)*(.7+.05*o.w)*1.6;p+=position*vec3(s,s*(1.1+.5*(1.-c)),s);
 vec4 mv=viewMatrix*vec4(p,1.);d=-mv.z;k=c;gl_Position=projectionMatrix*mv;if(ow>0.){vec4 q=projectionMatrix*viewMatrix*vec4(normal,0.);gl_Position.xy+=normalize(q.xy+1e-5)*ow*1.6/res*min(gl_Position.w,30.);}}`,fragmentShader:`uniform float ow,near,far;uniform vec3 fog,ink;varying float d,k;void main(){vec3 c=k<.35?vec3(1.,.86,.28):k<.7?vec3(1.,.50,.04):vec3(.9,.18,.02);if(ow>0.)c=ink;gl_FragColor=vec4(mix(c,fog,smoothstep(near,far,d)*.8),1.);\n#include <colorspace_fragment>\n}`}));m.frustumCulled=false;S.add(m)};mk(0);mk(3)};

/* ---- lava: ribbons that follow the rivers. Steep parts become lava falls ---- */
export const drawLava=()=>{RIVERS.forEach((r,k)=>{const mk=(a,b,fall)=>{const p=[],n=[],u=[],ix=[],M=6;for(let i=a;i<=b;i++){const q=r[i],w=q.w+1.9;for(let j=0;j<=M;j++){const t=j/M*2-1,hump=fall?.5*(1-t*t):.1*(1-t*t);p.push(q.x+q.nx*w*t,q.y+hump+.12,q.z+q.nz*w*t);n.push(0,1,0);u.push(t*w,fall?q.s-r[a].s+(r[a].y-q.y)*1.2:q.s);if(i<b&&j<M){const e=(i-a)*(M+1)+j,f=e+M+1;ix.push(e,e+1,f,e+1,f+1,f)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);tag(g,C('#ff7a12'),fall?9:7);S.add(new T.Mesh(g,mat));if(fall){const q=r[b],o=r[b-1];if(r[a].y-q.y>5)splash(q.x,q.y+.2,q.z,q.w*1.5,atan2(q.x-o.x,q.z-o.z))}};
  let a=0,st=null;for(let i=1;i<r.length;i++){const g=abs(r[i].y-r[i-1].y)/4>1.25;if(st===null)st=g;if(g!==st){mk(a,i-1,st);a=i-1;st=g}}mk(a,r.length-1,st)});
 const g=new T.CircleGeometry(VOL.rim,40).rotateX(-PI/2),uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i),p.getZ(i));tag(g,C('#ff7a12'),7);const m=new T.Mesh(g,mat);m.position.set(VOL.x,VOL.lake,VOL.z);S.add(m)};
/* a sheet of falling lava from a spout. dir: angle it pours towards */
export const lavaFall=(x,y,z,w,h,dir=0,k=9,out=1.4)=>{const g=new T.PlaneGeometry(w,h,4,10),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const v=.5-p.getY(i)/h,X=p.getX(i)/w*2;p.setXYZ(i,p.getX(i)*(1+.12*v),-v*h,out*Math.sqrt(max(0,v))+.35*(1-X*X)+.2);if(k===9)u.setXY(i,X*w*.5+x,v*h)}g.computeVertexNormals();soft(()=>put(g,'#ff7a12',k,M4(x,y,z,[1,1,1],[0,dir,0])));if(k===9&&h>5){const e=V(0,-h,out+.3).applyMatrix4(M4(x,y,z,[1,1,1],[0,dir,0])).applyMatrix4(ST.base);splash(e.x,e.y,e.z,w,dir)}};
export const pool=(x,y,z,r,k=7,sx=1)=>{const g=new T.CircleGeometry(r,26).rotateX(-PI/2),uv=g.attributes.uv,p=g.attributes.position;if(k===7)for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)+x,p.getZ(i)+z);soft(()=>put(g,k===7?'#ff7a12':'#59c8e8',k,M4(x,y,z,[sx,1,1])))};

/* ---- fire: comic flames in three flat colours, with a dark outline ---- */
export const FL=[];export const flame=(x,y,z,s,o={})=>{const v=V(x,y,z).applyMatrix4(ST.base);FL.push({x:v.x,y:v.y,z:v.z,s:s*.8,h:s*(o.h||1.5)});if(!o.dark)lamps.push(V(v.x,v.y+s,v.z))};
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
const fu={t:{value:0},near:{value:1},far:{value:2},fog:{value:now.low},ink:{value:new T.Color('#4a0f08')},res:{value:new T.Vector2(1,1)}};
export const fireM=new T.ShaderMaterial({uniforms:{...fu,ow:{value:0}},vertexShader:FV,fragmentShader:FF}),fireI=new T.ShaderMaterial({uniforms:{...fu,ow:{value:3}},vertexShader:FV,fragmentShader:FF,side:T.BackSide});
const flameG=lo=>{const q=[[0,-.04],[.3,.02],[.46,.16],[.47,.32],[.38,.5],[.25,.68],[.12,.85],[0,1]],P=new T.SplineCurve(q.map(a=>new T.Vector2(...a))).getPoints(lo?7:11);P[0].x=P.at(-1).x=0;const G=new T.LatheGeometry(P,lo?8:12),L=[G];if(!lo)for(let i=0;i<3;i++){const a=i*2.1+.5;L.push(new T.LatheGeometry(P,8).applyMatrix4(M4(Math.sin(a)*.24,.04,Math.cos(a)*.24,[.52,.62-i*.07,.52],[Math.cos(a)*.34,0,-Math.sin(a)*.34])))}const o=[[0,-.24],[.10,-.17],[.13,-.06],[.09,.08],[.04,.18],[0,.27]].map(a=>new T.Vector2(...a));for(let i=1;i<=(lo?1:3);i++)L.push(new T.LatheGeometry(o,lo?5:7));let m=0;L.forEach((g,i)=>{const e=i>=L.length-(lo?1:3)?++m:0;g.setAttribute('lk',new T.Float32BufferAttribute(new Array(g.attributes.position.count).fill(e),1))});return mergeGeometries(L)};
export const fires=(list,holder=S)=>{const g=flameG(),n=list.length,ph=new Float32Array(n);list.forEach((_,i)=>ph[i]=(i*2.399)%6.28);g.setAttribute('ph',new T.InstancedBufferAttribute(ph,1));const a=new T.InstancedMesh(g,fireM,n),b=new T.InstancedMesh(g,fireI,n);list.forEach((f,i)=>a.setMatrixAt(i,M4(f.x,f.y,f.z,[f.s,f.h,f.s])));b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;holder.add(a,b);return a};

/* the hundreds of fires of the city: the few near you are drawn in full, the rest with a tenth of the work */
let lit=null;export const cityFires=()=>{const n=FL.length,NEAR=min(70,n),mk=(lo,n)=>{const a=fires(Array.from({length:n},()=>({x:0,y:0,z:0,s:1,h:1})),S),b=S.children.at(-1);if(lo){const g=flameG(true);g.setAttribute('ph',a.geometry.getAttribute('ph'));a.geometry.dispose();a.geometry=b.geometry=g}return{a,b,ph:a.geometry.getAttribute('ph')}};
 lit={near:mk(false,NEAR),far:mk(true,n),NEAR,k:0,M:FL.map(f=>M4(f.x,f.y,f.z,[f.s,f.h,f.s]).clone()),L:FL.map((f,i)=>({f,i,d:0}))};sortFires({x:0,y:0,z:0})};
const sortFires=cp=>{const{near:N,far:R,L,M,NEAR}=lit;for(const o of L)o.d=hypot(o.f.x-cp.x,o.f.y-cp.y,o.f.z-cp.z)/o.f.s;L.sort((a,b)=>a.d-b.d);let a=0,b=0;for(const o of L){const q=a<NEAR&&o.d<34?N:R,n=q===N?a++:b++;q.a.setMatrixAt(n,M[o.i]);q.ph.array[n]=(o.i*2.399)%6.28}N.a.count=N.b.count=a;R.a.count=R.b.count=b;for(const q of[N,R]){q.a.instanceMatrix.needsUpdate=q.ph.needsUpdate=true}};

/* place one flame at o so that it burns in direction d. s: width, h: length */
const ax=V(),ay=V(),az=V();export const along=(o,d,s,h,m=new T.Matrix4)=>{ay.copy(d).normalize();ax.set(-ay.z,0,ay.x);if(ax.lengthSq()<1e-4)ax.set(1,0,0);ax.normalize();az.crossVectors(ax,ay);return m.makeBasis(ax.multiplyScalar(s),ay.multiplyScalar(h),az.multiplyScalar(s)).setPosition(o)};
/* a steady jet of fire from a to b that widens on its way */
export const jet=(a,b,n,s0,s1)=>{const d=b.clone().sub(a),L=d.length(),F=fires(Array.from({length:n},()=>({x:0,y:0,z:0,s:1,h:1})));for(let i=0;i<n;i++)F.setMatrixAt(i,along(a.clone().addScaledVector(d,i/n*.78),d,mix(s0,s1,i/(n-1)),L*mix(.42,.34,i/(n-1))));return F};

/* ---- smoke from the volcano and the forges ---- */
const PUFFS=[];export const smoke=(x,y,z,s,h,n,c)=>PUFFS.push({x,y,z,s,h,n,c:new T.Color(c)});let PI1;
export const drawSmoke=()=>{const n=PUFFS.reduce((a,p)=>a+p.n,0),g=new T.IcosahedronGeometry(1,2),m=new T.MeshToonMaterial({color:'#fff'});PI1=new T.InstancedMesh(g,m,n);const J=new T.InstancedMesh(ns(g),inkM,n);J.instanceMatrix=PI1.instanceMatrix;PI1.frustumCulled=J.frustumCulled=false;S.add(PI1,J);let k=0;for(const p of PUFFS)for(let i=0;i<p.n;i++)PI1.setColorAt(k++,p.c.clone().multiplyScalar(i%3?1:.86))};
const mm=new T.Matrix4,qq=new T.Quaternion,p1=V(),s1=V();
const moveSmoke=()=>{let k=0;const t=calm?3:ST.time;for(const p of PUFFS)for(let i=0;i<p.n;i++){const f=(t*(p.h>60?.016:.1)+i/p.n+p.x*.01+7)%1,r=p.s*(.3+f*1.35)*(f>.8?(1-f)*5:min(1,f*12)),a=i*2.4;p1.set(p.x+cos(a)*p.s*.5*(.3+f)+f*f*p.h*.75,p.y+f*p.h,p.z+sin(a)*p.s*.5*(.3+f)+f*p.h*.12);PI1.setMatrixAt(k++,mm.compose(p1,qq,s1.set(r,r*.88,r)))}PI1.instanceMatrix.needsUpdate=true};

/* ---- embers drifting up around the player ---- */
let EM;const N=130,ES=[];
export const drawEmbers=()=>{EM=new T.InstancedMesh(new T.OctahedronGeometry(.055),new T.MeshBasicMaterial({color:'#ff9a1e'}),N);EM.frustumCulled=false;S.add(EM);for(let i=0;i<N;i++)ES.push([rnd()*60,rnd()*26,rnd()*60,rr(.5,1.4),rnd()*6])};
const wrap=(v,c,w)=>((v-c+w/2)%w+w)%w+c-w/2;
const moveEmbers=c=>{const t=calm?0:ST.time;for(let i=0;i<N;i++){const e=ES[i],s=1+.5*sin(t*5+e[4]);p1.set(wrap(e[0]+sin(t*.5+e[4])*3+t*.9,c.x,60),wrap(e[1]+t*e[3],c.y,26),wrap(e[2]+cos(t*.4+e[4])*3,c.z,60));EM.setMatrixAt(i,mm.compose(p1,qq,s1.set(s,s*1.5,s)))}EM.instanceMatrix.needsUpdate=true};
export const moveNature=(dt,c)=>{fu.t.value=calm?1:ST.time;fu.near.value=now.near;fu.far.value=now.far;fu.res.value.set(innerWidth*ST.pr,innerHeight*ST.pr);fireI.uniforms.ow.value=3*ST.pr;if(lit&&++lit.k%14===1)sortFires(c);if(ST.frame%2===0){moveSmoke();moveEmbers(c)}};

/* ---- trees ---- */
export const initTrees=()=>{const V1=[];
 for(let k=0;k<3;k++)V1.push(mkVar(()=>{const b='#6e3a26';tube(b,3,[V(0,-1.4,0),V(.25,1.6,.15),V(-.25+k*.2,3.6,.1),V(.15,5.4,0)],.62,.3,6,7,.12);for(let i=0;i<4;i++){const a=i*1.6+k;tube(b,3,[V(0,3.2+i*.3,0),V(cos(a)*1.5,4.7,sin(a)*1.5),V(cos(a)*2.9,5.9,sin(a)*2.9)],.27,.1,4,5)}for(let i=0;i<4;i++){const a=i*1.57+.6;tube(b,3,[V(0,.3,0),V(cos(a)*.8,-.1,sin(a)*.8),V(cos(a)*1.5,-.7,sin(a)*1.5)],.26,.1,3,5)}},()=>put(new T.CylinderGeometry(.3,.6,7,5),'#6e3a26',0,M4(0,2.4,0)),70,330));
 const CY=mkVar(()=>{cyl('#6e3a26',3,0,.2,0,.2,.26,2.2,6);for(const[y,r,h,c]of[[1.2,.95,3.4,'#4f8a34'],[2.6,.86,3.6,'#5f9a36'],[4.4,.66,3.6,'#4f8a34']])put(lathe([[0,0],[r*.7,.25],[r,h*.32],[r*.72,h*.66],[0,h]],9,1),c,8,M4(0,y,0))},()=>put(lathe([[0,1],[.95,2.6],[.6,5.4],[0,8]],6),'#4f8a34',8),75,420);
 return{tree:(x,z,s,cs=pick(LEAF),y=H(x,z))=>{place(pick(V1),x,y,z,rnd()*6,s);for(let i=0;i<4;i++){const a=i*1.6+rnd()*.5;clump(x+cos(a)*2.6*s,y+(6+rnd()*.9)*s,z+sin(a)*2.6*s,rr(2,2.7)*s,pick(cs),.72)}clump(x,y+7.5*s,z,2.9*s,pick(cs),.74);clump(x+.5*s,y+8.9*s,z-.3*s,1.8*s,pick(cs),.8);solid.push({x,z,r:.7*s,top:y+9,bot:-99,hard:0})},
  cypress:(x,z,s=1,y=H(x,z))=>{place(CY,x,y,z,rnd()*6,s);solid.push({x,z,r:.7*s,top:y+9,bot:-99,hard:0})}}};
