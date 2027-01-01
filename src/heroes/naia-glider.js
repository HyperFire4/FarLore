/* Naia's hang glider. An ordinary one in its shape: a keel, two leading edges, a bar below to steer with, and she hangs under it on her front. But the keel is her own
   trident, which leaps out of her hand, and the sail is a sheet of living water that spreads from it. Two streams trail from its tips.
   Metres, seen from her hips: x to her left, y up, z ahead */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,mix,ss,V,calm,now} from '../world/palette.js';
import {mat,wear,kindsOf,cam} from '../world/ink.js';
import {TOOLS,buf,mkBuf,inkH,HS,bi,BQ} from '../world/hero.js';
import {MP,MQ,LQ,FLAT,AS,ARM,twist,refresh} from '../world/animation.js';
import {hold,memory} from './arm.js';
import {close} from './rider-sword.js';
import {TRI} from './naia-hold.js';
import * as W from './naia-water.js';
import * as I from '../fight/ink.js';
const {add,into,tubeR,cord}=TOOLS,GOLD='#e0ad4a',PALE='#f6d88c',PEARL='#d3dae3',SASH='#4a4aa6',GLOW='#58f2ff',G=10,none=()=>[['Hips',1]];
export const GL={o:0,v:0,fast:0,dive:0,flare:0,bank:0,was:false,M:new T.Matrix4()};
const lerp=(k,t,r,dt)=>GL[k]+=(t-GL[k])*(1-Math.exp(-dt*r));
/* ---- its shape ---- */
const TOPY=1.12,NOSE=V(0,TOPY,1.22),TIPX=3.35,NB=9,BAR=V(.56,-.34,.62);
/* the front edge at u from 0 (nose) to 1 (tip), and the back edge, drawn in between the battens */
const front=(u,o)=>o.set(TIPX*u,TOPY+.10*sin(u*PI*.9)+.20*u*u,1.22-1.72*u-.34*u**3),backZ=u=>{const z=mix(-1.22,-1.02,u)-.16*u*u,f=abs(sin(u*PI*5.5));return z+.17*(1-f**.7)*(1-.3*u)*ss(0,.12,u)};
const at=(u,v,o)=>{front(u,o);const z0=o.z,z1=u>.995?z0-.20:min(z0-.18,backZ(u)),c=z0-z1;o.z=mix(z0,z1,v);/* it bellies up between keel and edge, and behind the front */o.y+=.20*c*sin(v**.7*PI)*(.35+sin(u*PI)*.65)-.10*v*(1-u)*.6;return o};
let frame,shell,sail;const UN={t:{value:0},o:{value:0},lit:{value:1},fast:{value:0},flap:{value:0}};
const sailG=()=>{const NU=44,NV=12,p=[],w=[],ix=[],e=V(0,0,0);for(const s of[1,-1]){const b=p.length/3;for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){at(i/NU,j/NV,e);p.push(e.x*s,e.y,e.z);w.push(i/NU*s,j/NV);if(i<NU&&j<NV){const a=b+i*(NV+1)+j;ix.push(a,a+NV+1,a+1,a+1,a+NV+1,a+NV+2)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('w',new T.Float32BufferAttribute(w,2));g.setIndex(ix);return g};
const OPEN=`uniform float t,o,flap;vec3 unfold(vec3 p,float u,float v){float k=smoothstep(0.,1.,clamp(o*1.35-abs(u)*.35,0.,1.));p.x*=mix(.04,1.,k);p.z=mix(1.1-abs(u)*.5-v*1.5,p.z,k);p.y+=flap*v*(.045*sin(v*6.-t*9.+abs(u)*7.)+.03*sin(u*13.+t*5.));return p;}`;
const sailM=()=>new T.ShaderMaterial({transparent:true,depthWrite:true,side:T.DoubleSide,uniforms:UN,
 vertexShader:`attribute vec2 w;varying vec2 q;varying vec2 xz;varying float up;${OPEN}void main(){q=w;vec3 p=unfold(position,w.x,w.y);xz=position.xz;vec4 m=modelMatrix*vec4(p,1.);up=m.y-cameraPosition.y;gl_Position=projectionMatrix*viewMatrix*m;}`,
 fragmentShader:`varying vec2 q;varying vec2 xz;varying float up;uniform float t,lit,fast,o;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float a=abs(q.x),v=q.y,px=max(fwidth(v),.002);
  /* the water runs from the front edge backwards */vec2 p=vec2(xz.x*2.2,xz.y*1.1+t*(1.3+fast));float w=n(p)+.5*n(p*2.3+4.);
  vec3 c=mix(vec3(.10,.56,.74),vec3(.03,.30,.52),smoothstep(.1,.95,v));c=mix(c,vec3(.17,.76,.86),step(.86,w));c=mix(c,vec3(.02,.24,.45),step(w,.42)*.6);
  /* the net of light one sees on the bottom of shallow water */float l=abs(n(p*1.5+vec2(0.,t*.4))-.5)+abs(n(p*1.1-vec2(t*.3,3.))-.5)*.6;c=mix(c,vec3(.72,.97,1.),(1.-smoothstep(.045,.075,l))*.85);
  /* fish scales near the keel */{vec2 g=vec2(a*19.,(v)*9.);float r=mod(floor(g.y),2.)*.5;vec2 f=vec2(fract(g.x+r)-.5,fract(g.y));float d=length(f*vec2(1.,.85)),s=smoothstep(.44,.50,d)*step(f.y,.62);c=mix(c,c*.55,s*smoothstep(.34,.24,a+v*.05)*.9);}
  /* gold-rimmed panels: thin dark seams where the battens lie */float b=abs(fract(a*5.5+.5)-.5)/5.5;c=mix(c,vec3(.02,.13,.24),1.-smoothstep(.003,.006,b+.0*px));
  /* foam at the back, ink round it all */float f=n(vec2(xz.x*6.,t*2.))*.05;c=mix(c,vec3(.93,1.,1.),smoothstep(.90-f,.915-f,v));c=mix(c,vec3(.02,.12,.22),max(smoothstep(.982-px*2.,.984,v),smoothstep(.992,.996,a)));
  /* from below the light shines through */if(up>0.)c=mix(c,c*1.25+.05,.6);gl_FragColor=vec4(c*lit,.90*smoothstep(0.,.15,o));
  #include <colorspace_fragment>
 }`});
const frameG=()=>{const B=mkBuf();into(B);const cm=p=>[p.x*100,p.y*100,p.z*100],e=V(0,0,0);
 for(const s of[1,-1]){const S=(p)=>{p.x*=s;return cm(p)};/* leading edges, thick in front and thin at the tips, which curl up like the fin of a fish */cord(Array.from({length:12},(_,i)=>S(front(i/11,e))),3.0,PEARL,none,0,7,.9);cord([.02,.16,.30].map(u=>S(front(u,e))),3.8,GOLD,none,G,7);cord([.93,.97,1].map(u=>S(front(u,e))),2.4,GOLD,none,G,6);
  {front(1,e);const x=e.x*100,y=e.y*100,z=e.z*100;cord([[s*(x-8),y-1,z+5],[s*(x+8),y+5,z-16],[s*(x+17),y+20,z-38],[s*(x+15),y+39,z-60]],2.6,GOLD,none,G,6,.8);cord([[s*(x-2),y,z-10],[s*(x+6),y+6,z-34],[s*(x+4),y+17,z-54]],1.7,PALE,none,G,5,.9)}
  /* battens */for(let k=1;k<=5;k++){const u=k/5.5;cord([.02,.25,.5,.75,.97].map(v=>{at(u,v,e);e.y+=.012;return S(e)}),.95,PALE,none,G,5,.5)}
  /* crossbar, the frame she steers with, and the wires */cord([[0,TOPY*100-5,38],[s*88,TOPY*100-4,30],[s*186,TOPY*100+6,18]],1.5,GOLD,none,G,6);cord([[s*3,TOPY*100-4,34],[s*BAR.x*100,BAR.y*100,BAR.z*100]],1.75,PEARL,none,0,7);cord([[s*BAR.x*100,BAR.y*100-4,BAR.z*100],[s*BAR.x*100,BAR.y*100+7,BAR.z*100-1.4]],2.6,GOLD,none,G,7);
  for(const q of[[s*186,TOPY*100+5,18]])cord([[s*BAR.x*100,BAR.y*100+3,BAR.z*100],q],.35,'#26303c',none,0,3);
  /* the sling she hangs in */cord([[s*2,TOPY*100-4,2],[s*9,70,-2],[s*15,26,-4],[s*17,6,-4]],1.1,SASH,none,0,5)}
 cord([[-BAR.x*100-5,BAR.y*100,BAR.z*100],[BAR.x*100+5,BAR.y*100,BAR.z*100]],1.9,GOLD,none,G,8);for(const s of[1,-1])cord([[s*12,BAR.y*100,BAR.z*100],[s*36,BAR.y*100,BAR.z*100]],2.3,'#1f6f84',none,0,8);
 /* behind the trident the keel goes on in gold, and ends in a fluke */cord([[0,TOPY*100-1,0],[0,TOPY*100-4,-70],[0,TOPY*100-9,-128]],2.1,GOLD,none,G,7);for(const s of[1,-1]){cord([[0,TOPY*100-9,-124],[s*16,TOPY*100-5,-142],[s*34,TOPY*100+3,-166]],2.4,GOLD,none,G,6,.9);cord([[0,TOPY*100-9,-130],[s*9,TOPY*100-8,-148],[s*15,TOPY*100-4,-164]],1.6,PALE,none,G,5,.9)}
 {const g=new T.OctahedronGeometry(1,0).toNonIndexed().scale(4,5.5,4).translate(0,TOPY*100-9,38);g.computeVertexNormals();add([[g,GLOW,5]],none)}
 const g=buf(B),h=buf(B,1);for(const q of[g,h]){q.deleteAttribute('skinIndex');q.deleteAttribute('skinWeight')}return[g,h]};
export const parts=()=>[frame,shell,sail];
export const make=()=>{const[g,h]=frameG(),p=mat.clone();p.onBeforeCompile=mat.onBeforeCompile;wear(p,kindsOf(g));frame=new T.Mesh(g,p);shell=new T.Mesh(h,inkH);sail=new T.Mesh(sailG(),sailM());frame.castShadow=true;sail.renderOrder=4;for(const m of parts()){m.matrixAutoUpdate=false;m.frustumCulled=false;m.visible=false}return parts()};

/* ---- how she hangs in it ---- */
export const pitch=()=>mix(mix(1.22,1.42,GL.fast)+.34*GL.dive,.35,GL.flare);
export const neck=g=>g*mix(mix(.62,.72,GL.fast),.30,GL.dive);
/* roughly where her arms go. The hands then close round the bar */
export const arm=(s,k,o)=>o.set((s?-1:1)*[.42,.10,.05][k],[.05,.30,.35][k],[.9,.95,.95][k]).normalize();
const LEGS=['Left','Right'].map(n=>[n+'UpLeg',n+'Leg',n+'Foot']),ax=V(1,0,0),q=new T.Quaternion(),qi=new T.Quaternion(),MEM=[memory(),memory()],g=V(0,0,0),d=V(0,0,0),k_=V(0,0,0),SP=bi('Spine2'),CQ=new T.Quaternion(),R=new T.Quaternion(),eu=new T.Euler();
/* how the glider lies in the air, seen from her: it pitches less than she does, and leans into the bend */
const tilt=o=>o.setFromEuler(eu.set(.02+.10*GL.fast+.62*GL.dive-.22*GL.flare-.05*max(0,P.vy)*.2,0,-0+ST.turnV*-.0+GL.bank*.52,'YXZ')),HP=V(0,1.01,0);
export const pose=dt=>{const w=AS.gl;if(w<.02){MEM[0].on=MEM[1].on=false;return}
 LEGS.forEach((L,s)=>{const sw=sin(ST.time*1.7+s*2)*.05;for(const n of L){const i=bi(n);LQ[i].slerp(FLAT[i],w*.92)}refresh(bi(L[0]));twist(L[0],q.setFromAxisAngle(ax,w*(-.05+sw+(s?.10:-.02)-.5*GL.flare)));twist(L[1],q.setFromAxisAngle(ax,w*((s?.34:.14)*(1-.5*GL.fast)+.6*GL.flare-sw)));twist(L[2],q.setFromAxisAngle(ax,w*.85))});
 tilt(R);CQ.copy(MQ[SP]).multiply(qi.copy(BQ[SP]).invert());for(const s of[0,1]){const k=s?-1:1;/* she pulls the bar to her when she is fast, and shifts it against the bend */g.set(k*.25-GL.bank*.10,BAR.y,BAR.z).applyQuaternion(R).add(HP).divideScalar(HS);d.set(-k,0,0).applyQuaternion(R);hold(s,g,d,k_.set(k*.9,.1,-.35),CQ,w,MEM[s],dt,false,1500);close(s,w)}};

/* ---- how it moves ---- */
const TAIL=[0,1].map(()=>({n:0,p:Array.from({length:26},()=>V(0,0,0))}));let gap=0;const a=V(0,0,0),b=V(0,0,0),S1=V(1,1,1),SC=V(HS,HS,HS),M1=new T.Matrix4(),KEEL=new T.Matrix4(),ROT=new T.Quaternion(),UPQ=new T.Quaternion();
export const reset=()=>{Object.assign(GL,{o:0,v:0,fast:0,dive:0,flare:0,bank:0,was:false});for(const t of TAIL)t.n=0;TRI.keel=null;if(frame)for(const m of parts())m.visible=false};
export const move=(dt,air)=>{const G_=GL,on=P.gl&&!P.hide,h=min(dt,.04),w=on?11:13,z=on?.66:1;if(on&&!G_.was)G_.burst=1;G_.was=on;G_.v+=(((on?1:0)-G_.o)*w*w-2*z*w*G_.v)*h;G_.o=max(0,G_.o+G_.v*h);if(!on&&G_.o<.03)G_.o=G_.v=0;
 lerp('dive',P.dive?1:0,P.dive?4:3,dt);lerp('fast',on?ss(10,20,P.v):0,2.4,dt);lerp('flare',on&&air<.7&&!P.dive&&P.vy<0?1:0,6,dt);lerp('bank',on?ST.turnV:0,7,dt);
 const show=G_.o>.03&&!P.hide;for(const m of parts())m.visible=show;TRI.keel=on||G_.o>.5&&!P.gr?KEEL:null;if(!show){for(const t of TAIL)t.n=0;return}
 const U=UN;U.t.value=calm?0:U.t.value+dt;U.o.value=G_.o;U.fast.value=G_.fast+G_.dive;U.flap.value=.5+.9*G_.fast+G_.dive;U.lit.value=mix(1,.55,now.night);
 tilt(R);ROT.setFromAxisAngle(a.set(0,1,0),P.a);R.premultiply(ROT);a.copy(HP).applyQuaternion(ROT);a.x+=P.x;a.y+=P.y+(calm?0:sin(ST.time*1.9)*.03);a.z+=P.z;G_.M.compose(a,R,S1);sail.matrix.copy(G_.M);sail.matrixWorldNeedsUpdate=true;
 const k=min(1,G_.o);M1.makeScale(mix(.06,.01,1-k)*0+.01*mix(.08,1,k),.01*mix(.3,1,k),.01);frame.matrix.copy(G_.M).multiply(M1);shell.matrix.copy(frame.matrix);frame.matrixWorldNeedsUpdate=shell.matrixWorldNeedsUpdate=true;
 /* the trident lies along the keel, its points ahead of the nose */KEEL.copy(G_.M).multiply(M1.makeRotationX(PI/2).setPosition(0,TOPY+.01,.93)).scale(SC.setScalar(HS));
 if(G_.burst){G_.burst=0;for(let i=0;i<W.few(44);i++){const u=W.rnd(-1,1);at(abs(u),W.rnd(0,1),b);b.x*=Math.sign(u)*.4;b.applyMatrix4(G_.M);W.drop(b.x,b.y,b.z,(b.x-P.x)*5,W.rnd(-1,4),(b.z-P.z)*3,W.rnd(.04,.11),W.rnd(.4,.9))}}
 if(on&&!calm&&Math.random()<dt*(7+26*(G_.fast+G_.dive))){const u=W.rnd(-1,1);at(abs(u),1,b);b.x*=Math.sign(u);b.applyMatrix4(G_.M);W.drop(b.x,b.y,b.z,sin(P.a)*P.v*.6,P.vy*.6-.5,cos(P.a)*P.v*.6,W.rnd(.03,.065),.8)}
 /* the streams behind the tips */gap+=dt;const push=gap>1/42;if(push)gap=0;for(const s of[0,1]){const t=TAIL[s];b.set((s?-1:1)*(TIPX+.12),TOPY+.42,-1.35).applyMatrix4(G_.M);if(!t.n||t.p[0].distanceToSquared(b)>25){for(const o of t.p)o.copy(b);t.n=1}if(push)t.p.unshift(t.p.pop());t.p[0].copy(b)}};
export const draw=()=>{if(!GL.o||P.hide||!sail?.visible||calm)return;const k=min(1,GL.o)*ss(6,13,P.v);if(k<.05)return;for(const t of TAIL)if(t.n)I.strand(t.p,t.p.length,u=>(.035+.10*sin(min(1,u*1.3+.08)*PI*.8))*(1-u**3)*(1+GL.fast*.5),W.SEA,k*.95,12,2,null,-ST.time*2.2,3-ST.time*2.2)};
