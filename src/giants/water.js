/* The water of the drowned street and the lake, and everything that moves in it.
   Ripples are real waves: a height map round the player, worked out on the graphics card. Swimmers, the boat and falling things push it,
   and waves run out, cross each other and come back from the quays and from the stone heads. */
import * as T from 'three';
import {R,S,U,mat,inkM,cam as eye} from '../world/ink.js';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,floor,atan2,rr,calm,now} from '../world/palette.js';
import {V,C,put,box,cyl,M4,CARVE} from './kit.js';
import {buildGeo} from '../world/instancing.js';
import {ns} from '../world/kit.js';
import {H,GR} from './land.js';

/* slow swell of the open water. The same sum is used on the graphics card, see kind 36 in ink.js */
export const swell=(x,z)=>calm?0:.07*sin(x*.11+z*.07+ST.time*.9)+.05*sin(z*.13-x*.06+ST.time*1.3);
/* is there water to float on here? */
const wet=(x,z)=>x>-256&&x<256&&z>-492&&z<328&&H(x,z)<-.4;

/* ---------------- waves ---------------- */
const N=256,SIZE=64,CELL=SIZE/N,STEP=1/60,MAX=14;let A,B,quad,cam,sim,ox=0,oz=0,left=0,busy=0;const push=[];
/* something lifts or presses the water. a: metres, r: how wide */
export const poke=(x,z,r,a)=>{if(push.length<MAX*4&&abs(x-P.x)<SIZE/2&&abs(z-P.z)<SIZE/2){push.push(x,z,r,a);busy=6}};
/* a body that moves through water: the water closes behind it and is pressed aside in front */
const body=(o,x,z,r,a)=>{if(o.x!==undefined&&hypot(x-o.x,z-o.z)<4&&hypot(x-o.x,z-o.z)>.01){poke(x,z,r,-a);poke(o.x,o.z,r,a)}o.x=x;o.z=z};
const makeWaves=()=>{const t=()=>new T.WebGLRenderTarget(N,N,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false});A=t();B=t();
 const d=new Uint16Array(GR.nx*GR.nz);for(let i=0;i<d.length;i++)d[i]=T.DataUtils.toHalfFloat(max(-20,min(20,GR.h[i])));const land=new T.DataTexture(d,GR.nx,GR.nz,T.RedFormat,T.HalfFloatType);land.minFilter=land.magFilter=T.LinearFilter;land.needsUpdate=true;
 sim=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{p:{value:null},land:{value:land},o:{value:new T.Vector3()},mv:{value:new T.Vector2()},gr:{value:new T.Vector4(GR.x,GR.z,GR.s*GR.nx,GR.s*GR.nz)},hd:U.heads,n:{value:0},s:{value:Array.from({length:MAX},()=>new T.Vector4())}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D p,land;uniform vec3 o;uniform vec2 mv;uniform vec4 gr,hd[8];uniform int n;uniform vec4 s[${MAX}];varying vec2 u;
float at(vec2 q){return any(greaterThan(abs(q-.5),vec2(.5)))?0.:texture2D(p,q).r;}
void main(){vec2 q=u+mv,w=o.xy+u*o.z;float e=${(1/N).toFixed(8)};vec2 v=any(greaterThan(abs(q-.5),vec2(.5)))?vec2(0.):texture2D(p,q).rg;
 float l=at(q+vec2(e,0.))+at(q-vec2(e,0.))+at(q+vec2(0.,e))+at(q-vec2(0.,e)),l2=at(q+vec2(e,e))+at(q+vec2(-e,e))+at(q+vec2(e,-e))+at(q-vec2(e,e)),k=.115;
 float h=v.r+(v.r-v.g)*.988+k*(l*.6667+l2*.1667-v.r*3.3333);
 for(int i=0;i<${MAX};i++){if(i>=n)break;vec2 d=(w-s[i].xy)/s[i].z;h+=s[i].w*exp(-dot(d,d));}
 h*=.9985;if(texture2D(land,(w-gr.xy)/gr.zw+.5/vec2(${GR.nx}.,${GR.nz}.)).r>-.5)h=0.;for(int i=0;i<8;i++)if(distance(w,hd[i].xz)<hd[i].w*1.5)h=0.;
 vec2 b=smoothstep(vec2(.5),vec2(.44),abs(u-.5));float f=b.x*b.y;gl_FragColor=vec4(clamp(h,-1.5,1.5)*f,v.r*f,0.,1.);}`});
 const m=new T.Mesh(new T.PlaneGeometry(2,2),sim);m.frustumCulled=false;quad=new T.Scene();quad.add(m);cam=new T.Camera()};
const waves=dt=>{const near=wet(P.x,P.z)||P.y<9&&[[14,0],[-14,0],[0,14],[0,-14]].some(([a,b])=>wet(P.x+a,P.z+b));if(!A||!near||(busy-=dt)<=0){push.length=0;U.ripO.value.w=0;return}
 left=min(left+dt,STEP*3);const k=floor(left/STEP);if(!k)return;left-=k*STEP;const t=R.getRenderTarget();
 for(let i=0;i<k;i++){const x=Math.round(P.x/CELL)*CELL-SIZE/2,z=Math.round(P.z/CELL)*CELL-SIZE/2,u=sim.uniforms;if(!U.ripO.value.w){R.setRenderTarget(A);R.clear();U.ripO.value.w=1;ox=x;oz=z}
  u.p.value=A.texture;u.o.value.set(x,z,SIZE);u.mv.value.set((x-ox)/SIZE,(z-oz)/SIZE);u.n.value=i?0:push.length/4;if(!i)for(let j=0;j<push.length/4;j++)u.s.value[j].set(...push.slice(j*4,j*4+4));
  R.setRenderTarget(B);R.render(quad,cam);[A,B]=[B,A];ox=x;oz=z}
 push.length=0;R.setRenderTarget(t);U.rip.value=A.texture;U.ripO.value.set(ox,oz,1/SIZE,1)};

/* ---------------- drops that fly up ---------------- */
const DN=80,drops=Array.from({length:DN},()=>({t:9,d:1}));let dA,dB,dM,di=0,flying=false;const mm=M4(0,0,0,[0,0,0]);
const makeDrops=()=>{const g=new T.IcosahedronGeometry(1,1);dM=new T.MeshBasicMaterial({color:'#dff'});dA=new T.InstancedMesh(g,dM,DN);dB=new T.InstancedMesh(ns(g),inkM,DN);dB.instanceMatrix=dA.instanceMatrix;for(const m of[dA,dB]){m.frustumCulled=false;m.visible=false;S.add(m)}for(let i=0;i<DN;i++)dA.setMatrixAt(i,mm)};
const drop=(x,y,z,vx,vy,vz,s)=>{Object.assign(drops[di++%DN],{x,y,z,vx,vy,vz,s,t:0});flying=true};
const moveDrops=dt=>{if(!flying)return;flying=false;for(let i=0;i<DN;i++){const p=drops[i];if(p.t>=9)continue;p.t+=dt;p.vy-=17*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<0&&p.vy<0||p.t>4){if(p.t<4&&p.s>.05)poke(p.x,p.z,.45,-.10*min(1,p.s*9));p.t=9;dA.setMatrixAt(i,mm.makeScale(0,0,0));flying=true;continue}flying=true;const e=eye.position,k=min(1,p.t*9)*min(1,hypot(p.x-e.x,p.y-e.y,p.z-e.z)/9),l=1+min(1.2,abs(p.vy)*.11);dA.setMatrixAt(i,mm.makeScale(p.s*k/l**.5,p.s*k*l,p.s*k/l**.5).setPosition(p.x,p.y,p.z))}
 dA.instanceMatrix.needsUpdate=true;dA.visible=dB.visible=flying;dM.color.copy(now.low).lerp(WHITE,.45)};
const WHITE=new T.Color('#f2fffb');
/* a splash. k: how hard, from 0 to 1. vx, vz: which way the body was moving */
export const splash=(x,z,k,vx=0,vz=0)=>{poke(x,z,.6+k*1.0,-.18-.42*k);if(calm)return;const n=Math.round(8+k*34);for(let i=0;i<n;i++){const a=i/n*6.283+rr(-.2,.2),v=rr(.7,1.6)*(1+2.6*k),up=rr(2,4.2)*(.8+1.5*k)*(i%3?1:1.35);drop(x+cos(a)*(.3+k*.5),.1,z+sin(a)*(.3+k*.5),cos(a)*v+vx*.3,up,sin(a)*v+vz*.3,rr(.03,.065)*(1+k*.9))}
 for(const f of FLOAT){const dx=f.x-x,dz=f.z-z,d=hypot(dx,dz)||1;if(d<10){const q=(1-d/10)*k*5;f.vx+=dx/d*q;f.vz+=dz/d*q;f.w+=rr(-1,1)*q*.4;f.dip-=q*.12}}};

/* ---------------- things that float: old planks and lily leaves as wide as a table ---------------- */
const FLOAT=[];let kinds=[];
const makeFloat=()=>{const plank=()=>{box('#7a624a',3,0,0,0,3.4,.2,.62);box('#5f4a37',3,.9,.12,0,.2,.06,.7);box('#5f4a37',3,-1,.12,0,.2,.06,.7)},lily=()=>{for(const[x,z,r,a,c]of[[0,0,1.25,.3,'#55763a'],[1.7,.8,.8,2.2,'#64863f'],[-.9,1.5,.62,4,'#4c6d37']]){const g=new T.CylinderGeometry(r,r*.94,.07,18,1,false,a,2*PI-.42);put(g,c,8,M4(x,.02,z));}ST.noInk=true;for(let k=0;k<2;k++)for(let i=0;i<7;i++){const a=i/7*2*PI+k*.4,g=new T.ConeGeometry(.12,.5,4).rotateX(.95-k*.5).translate(0,.2+k*.06,.2-k*.06).rotateY(a);put(g,k?'#fbeef2':'#e8c9d6',5,M4(.35,.05,-.2))}put(new T.SphereGeometry(.09,7,5),'#f0c850',5,M4(.35,.26,-.2));ST.noInk=false};
 for(const[f,n,r]of[[plank,16,1.2],[lily,22,1.5]]){const[g,h]=buildGeo(f),a=new T.InstancedMesh(g,mat,n),b=new T.InstancedMesh(h,inkM,n);b.instanceMatrix=a.instanceMatrix;a.receiveShadow=true;a.frustumCulled=b.frustumCulled=false;S.add(a,b);const l=[];
  for(let t=0;t<900&&l.length<n;t++){const lake=t%5<2,x=lake?rr(-170,150):rr(-54,54),z=lake?rr(-300,-140):rr(-110,300);if(!wet(x,z)||[[4,0],[-4,0],[0,4],[0,-4]].some(([p,q])=>!wet(x+p,z+q))||abs(x)<9&&r<1.4||U.heads.value.some(e=>hypot(e.x-x,e.z-z)<e.w*1.6+3))continue;if(FLOAT.some(o=>hypot(o.x-x,o.z-z)<7))continue;const o={x,z,hx:x,hz:z,r,a:rr(0,6),vx:0,vz:0,w:0,dip:0,dv:0,s:rr(.8,1.3),ph:rr(0,6)};l.push(o);FLOAT.push(o)}
  a.count=b.count=l.length;kinds.push([a,b,l])}};
const q4=new T.Quaternion(),e3=new T.Euler(),v3=V(0,0,0),s3=V(1,1,1);
/* others: round things that push, as x, z, radius, vx, vz */
const moveFloat=(dt,others)=>{for(const[a,b,l]of kinds){let any=false;const here=P.y<120&&P.z<480;for(let i=0;i<l.length;i++){const o=l[i],near=hypot(o.x-P.x,o.z-P.z)<60;if(near||!o.set){for(const[x,z,r,vx,vz]of others){const dx=o.x-x,dz=o.z-z,d=hypot(dx,dz)||1,g=r+o.r*o.s*.8-d;if(g>0){const nx=dx/d,nz=dz/d,rel=max(0,(vx-o.vx)*nx+(vz-o.vz)*nz);o.x+=nx*g*.5;o.z+=nz*g*.5;o.vx+=nx*(rel*.8+g*2);o.vz+=nz*(rel*.8+g*2);o.w+=(vx*nz-vz*nx)*.12;o.dip-=rel*.012;if(rel>.8)poke(o.x,o.z,.8,-.06)}}
    /* drag, and a lazy current that brings it home */
    const D=Math.exp(-dt*.55);o.vx=(o.vx+(o.hx-o.x)*.012*dt)*D;o.vz=(o.vz+(o.hz-o.z)*.012*dt)*D;o.w*=Math.exp(-dt*.6);const X=o.x+o.vx*dt,Z=o.z+o.vz*dt;if(wet(X,Z)){o.x=X;o.z=Z}else{o.vx*=-.4;o.vz*=-.4}o.a+=(o.w+(calm?0:.03*sin(ST.time*.2+o.ph)))*dt;
    o.dv+=(-o.dip*22-o.dv*2.4)*dt;o.dip+=o.dv*dt;o.set=true}
   const y=swell(o.x,o.z),t=calm?0:ST.time;e3.set(.035*sin(t*1.1+o.ph)+o.dip*.5,o.a,.04*sin(t*.9+o.ph*2)-o.dip*.3);a.setMatrixAt(i,mm.compose(v3.set(o.x,y+.05+max(-.3,min(.2,o.dip)),o.z),q4.setFromEuler(e3),s3.setScalar(o.s)));if(near)any=true}
  a.visible=b.visible=here;if(here)a.instanceMatrix.needsUpdate=true}};

/* ---------------- the swimmer ---------------- */
const me={},dive={y:0,v:0};let was=false,stroke=0,rain=0,wade=0;
/* how high the water carries him, measured from the still level. After a jump he goes under and comes up again */
export const lift=(x,z)=>swell(x,z)+dive.y+(calm?0:.03*sin(ST.time*2));
export const makeWater=()=>{makeWaves();makeDrops();makeFloat()};
/* boat: {x,z,a,v} or null */
export const moveWater=(dt,boat)=>{const swims=P.swim&&P.gr&&wet(P.x,P.z),sp=P.v,vx=sin(P.a)*sp,vz=cos(P.a)*sp;
 if(swims&&!was){const k=max(0,min(1,((P.imp||0)-2)/22));if(!P.edge&&!P.climb){splash(P.x,P.z,k,vx,vz);dive.v=-min(10,(P.imp||0)*.52)}P.imp=0}
 if(swims){const deep=min(0,H(P.x,P.z)+1.6);dive.v+=(-15*dive.y-3.1*dive.v)*dt;dive.y+=dive.v*dt;if(dive.y<deep){dive.y=deep;dive.v=0}body(me,P.x,P.z,.75,.10+.05*min(1,sp/4));if(sp>1.5&&(stroke-=dt)<0){stroke=sp>5?.30:.5;const s=(me.s=-(me.s||1));if(!calm)for(let i=0;i<(sp>5?4:2);i++)drop(P.x+cos(P.a)*s*.5+vx*.07,.06,P.z-sin(P.a)*s*.5+vz*.07,vx*.35+rr(-.6,.6),rr(1.2,2.4),vz*.35+rr(-.6,.6),rr(.022,.045));poke(P.x+cos(P.a)*s*.5+vx*.06,P.z-sin(P.a)*s*.5+vz*.06,.45,-.12)}else if(sp<.6&&(stroke-=dt)<0){stroke=.9;poke(P.x,P.z,.8,-.07)}}
 else{dive.y=dive.v=0;me.x=undefined;/* wading at the edge */if(P.gr&&P.y<.15&&P.y>-1.2&&wet(P.x,P.z)&&sp>.6&&(wade-=dt)<0){wade=.24;poke(P.x,P.z,.5,-.12);if(!calm)for(let i=0;i<3;i++)drop(P.x+rr(-.2,.2),.05,P.z+rr(-.2,.2),vx*.3+rr(-.8,.8),rr(1.2,2.4),vz*.3+rr(-.8,.8),rr(.02,.045))}}
 was=swims;const others=[];if(swims)others.push([P.x,P.z,.6,vx,vz]);
 if(boat){const c=sin(boat.a),s=cos(boat.a);boat.b??=[{},{},{}];[-2.7,0,2.7].forEach((d,i)=>{const x=boat.x+c*d,z=boat.z+s*d;others.push([x,z,1.25,-c*boat.sv,-s*boat.sv]);if(abs(boat.v)>.15)body(boat.b[i],x,z,1.1,.20);else boat.b[i].x=undefined})
  /* spray at the bow */if(abs(boat.v)>4&&!calm&&(boat.n=(boat.n||0)-dt)<0){boat.n=.13;for(const q of[-1,1])drop(boat.x-c*3.6+s*q*.5,.1,boat.z-s*3.6-c*q*.5,-c*3+s*q*rr(1,2.2),rr(1,2.1),-s*3-c*q*rr(1,2.2),rr(.02,.045))}}
 /* drips from the arches high above */
 if((rain-=dt)<0&&!calm){rain=rr(.25,.9);const x=P.x+rr(-20,20),z=P.z+rr(-20,20);if(wet(x,z))poke(x,z,.4,-.16)}
 moveFloat(dt,others);moveDrops(dt);waves(dt)};
