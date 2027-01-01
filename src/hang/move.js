/* Everything that moves by itself in the Hanging City and is no person: wheels and vanes that turn, the lift, the ferry, gliders in the air, cloth in the wind.
   What turns is one single drawing for each part of the city: every corner knows its axle (attribute mv), and the graphics card turns it */
import * as T from 'three';
import {P} from '../world/state.js';
import {warp} from '../world/walk.js';
import {now,calm} from '../world/palette.js';
import {S as SCENE,mat,inkM,U,NOISE} from '../world/ink.js';
import {buildGeo} from '../world/instancing.js';
import {hinges} from '../world/shipyard.js';
import {addMover,floorOf} from '../world/collide.js';
import {K,Q,LO,fine,beam,rod,links,lantern,STEEL,RUST,RUST2,CREAM,DK1,DK2,ROPE,W0,W1,W2,W3,AMBER,T as _T,V,M4,put,box,cyl,lathe,tube,at,soft,flat,ST,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {HUB,LIFT,AT,edgeR,TAU} from './land.js';

/* =============== PAINT FOR WHAT MOVES =============== its wood keeps to the thing and not to the place. mv.w: a hundred for each axle (1 x, 2 y, 3 z) and the speed */
const time={value:0},TURN=`attribute vec4 mv;uniform float uTurn;
void turn(inout vec3 p,inout vec3 n){if(mv.w<1.)return;float k=floor(mv.w/100.+.5),a=(mv.w-k*100.)*uTurn,c=cos(a),s=sin(a);vec3 q=p-mv.xyz;
 if(k<1.5){q=vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z);n=vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z);}else if(k<2.5){q=vec3(c*q.x+s*q.z,q.y,c*q.z-s*q.x);n=vec3(c*n.x+s*n.z,n.y,c*n.z-s*n.x);}else{q=vec3(c*q.x-s*q.y,s*q.x+c*q.y,q.z);n=vec3(c*n.x-s*n.y,s*n.x+c*n.y,n.z);}p=mv.xyz+q;}
`;
let PAINT;const paint=()=>{if(PAINT)return PAINT;const a=mat.clone(),b=inkM.clone(),A=mat.onBeforeCompile,B=inkM.onBeforeCompile;b.color=inkM.color;a.defines={TOON:'',HAS_0:1,HAS_3:1,HAS_5:1,GOTHIC:1,HANG:1};b.defines={};
 a.onBeforeCompile=s=>{A.call(a,s);s.uniforms.uTurn=time;s.vertexShader='varying vec3 vO;'+TURN+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 tP=position,tN=normal;vO=position;turn(tP,tN);vec3 objectNormal=tN;').replace('#include <begin_vertex>','vec3 transformed=tP;');
  s.fragmentShader='varying vec3 vO;\n'+s.fragmentShader.replace('vec2 q=an.x>an.z?wp.zy:wp.xy;','vec2 q=K==3.?(an.y>.72?vO.zx:an.x>.8?vO.zy:vO.yx):an.x>an.z?vO.zy:vO.xy;')};
 b.onBeforeCompile=s=>{B.call(b,s);s.uniforms.uTurn=time;s.vertexShader=TURN+s.vertexShader.replace('#include <begin_vertex>','vec3 tP=position,tN=normal;turn(tP,tN);vec3 transformed=tP;').replace('vec3 nn=normal;','vec3 nn=tN;')};
 a.customProgramCacheKey=()=>'hang paint';b.customProgramCacheKey=()=>'hang line';return PAINT={a,b}};
/* pieces drawn inside of f turn round the axle through x, y, z. axis: 1 x, 2 y, 3 z. speed: radians a second */
export const turning=(x,y,z,axis,speed,f)=>{const a=ST.bin.length,v=V(x,y,z).applyMatrix4(ST.base);f();for(let i=a;i<ST.bin.length;i++)ST.bin[i].mv=[v.x,v.y,v.z,axis*100+speed]};
const model=f=>{let L;const[g,h]=buildGeo(()=>{f();L=ST.bin});hinges(g,h,L);return[g,h]};
/* one drawing with its outline. far: from where it is no longer drawn */
const MODELS=[];
export const engine=(f,far=420)=>{const[g,h]=model(f),p=paint(),G=new T.Group(),m=new T.Mesh(g,p.a),i=new T.Mesh(h,p.b);m.castShadow=m.receiveShadow=true;g.computeBoundingSphere();h.boundingSphere=g.boundingSphere;G.add(m,i);SCENE.add(G);const o={G,g,i,far,at:g.boundingSphere};MODELS.push(o);return o};

/* =============== WHEELS =============== they stand in the plane of x and y, their axle is z */
export const gear=(r,t,o={})=>{const n=Math.round(r*TAU/1.15),s=new T.Shape(),c=o.c??RUST;for(let i=0;i<n;i++){const q=TAU/n,a=(i+(o.half?.5:0))*q;for(const[u,R]of[[-.5,r-.22],[-.26,r-.22],[-.17,r+.26],[.17,r+.26],[.26,r-.22]]){const x=sin(a+u*q)*R,y=cos(a+u*q)*R;i||u>-.5?s.lineTo(x,y):s.moveTo(x,y)}}s.closePath();const h=new T.Path();h.absarc(0,0,r*.76,0,TAU,true);s.holes.push(h);
 put(new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:10}).translate(0,0,-t/2),c,0);const m=r>4.5?8:6;for(let i=0;i<m;i++)put(new T.BoxGeometry(r*.13,r*.64,t*.7),o.c2??'#5a4a42',o.wood?K.wood:0,M4(sin(i/m*TAU)*r*.47,cos(i/m*TAU)*r*.47,0,[1,1,1],[0,0,-i/m*TAU]));
 put(new T.CylinderGeometry(r*.19,r*.19,t*1.5,12).rotateX(PI/2),'#4a3e38',0);put(new T.CylinderGeometry(r*.07,r*.07,t*1.9,8).rotateX(PI/2),'#8a7a6a',0);for(let i=0;i<m;i++)put(new T.SphereGeometry(.13,6,4),'#8a7a6a',0,M4(sin((i+.5)/m*TAU)*r*.87,cos((i+.5)/m*TAU)*r*.87,t*.52))};
export const waterWheel=(r,w)=>{for(const s of[-1,1]){const z=s*w/2;put(new T.TorusGeometry(r*.93,.16,5,30),W1,K.wood,M4(0,0,z));put(new T.TorusGeometry(r*.72,.13,5,30),W2,K.wood,M4(0,0,z));for(let i=0;i<8;i++)put(new T.BoxGeometry(.26,r*.9,.2),W2,K.wood,M4(sin(i/8*TAU)*r*.47,cos(i/8*TAU)*r*.47,z,[1,1,1],[0,0,-i/8*TAU]))}
 const n=18;for(let i=0;i<n;i++){const a=i/n*TAU;put(new T.BoxGeometry(.12,r*.27,w),i%2?W3:W2,K.wood,M4(sin(a)*r*.86,cos(a)*r*.86,0,[1,1,1],[0,0,-a+.35]))}put(new T.CylinderGeometry(.42,.42,w+1.6,10).rotateX(PI/2),W1,K.wood);for(const s of[-1,1])put(new T.CylinderGeometry(.5,.5,.3,10).rotateX(PI/2),STEEL,0,M4(0,0,s*(w/2+.3)))};
/* a wind wheel with n sails of cloth on wooden frames, in the plane of x and y */
export const sails=(r,n,c=[CREAM,RUST2])=>{put(new T.CylinderGeometry(r*.09,r*.09,.7,10).rotateX(PI/2),W1,K.wood);put(new T.ConeGeometry(r*.09,.5,10).rotateX(PI/2),STEEL,0,M4(0,0,.6));for(let i=0;i<n;i++){const a=-i/n*TAU,m=M4(0,0,0,[1,1,1],[0,0,a]);const q=(g,c,k,M)=>put(g,c,k,m.clone().multiply(M));q(new T.BoxGeometry(.16,r,.14),W1,K.wood,M4(0,r/2,.1));const g=new T.BoxGeometry(r*.25,r*.74,.035);q(g,c[i%c.length],0,M4(r*.15,r*.60,.16,[1,1,1],[0,.28,0]));for(let k=0;k<4;k++)q(new T.BoxGeometry(r*.27,.07,.08),W2,K.wood,M4(r*.14,r*(.26+k*.235),.2,[1,1,1],[0,.28,0]))}};

/* =============== CLOTH =============== banners, pennants and windsocks. One drawing for all of them. k: 0 banner that hangs, 1 pennant, 2 windsock */
const CL=[];export const cloth=(x,y,z,ry,w,h,c,c2,k=0)=>CL.push([x,y,z,ry,w,h,k,rnd()*9,new T.Color(c),new T.Color(c2??c)]);
export const makeCloth=()=>{const g=new T.InstancedBufferGeometry(),p=[],u=[],ix=[],N=10,M=6;for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){p.push(i/M-.5,j/N,0);u.push(i/M,j/N);if(j<N&&i<M){const a=j*(M+1)+i;ix.push(a,a+M+1,a+1,a+1,a+M+1,a+M+2)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);
 const at=(n,f,s)=>g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(CL.flatMap(f)),s));at('o',c=>c.slice(0,4),4);at('e',c=>c.slice(4,8),4);at('c1',c=>[c[8].r,c[8].g,c[8].b],3);at('c2',c=>[c[9].r,c[9].g,c[9].b],3);g.instanceCount=CL.length;
 const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:calm?{value:1}:U.time,fog:{value:now.low},ink:{value:now.ink},near:{value:80},far:{value:900}},vertexShader:`uniform float t;attribute vec4 o,e;attribute vec3 c1,c2;varying vec2 u;varying vec3 a,b;varying float k,s,d;void main(){u=uv;a=c1;b=c2;k=e.z;vec3 p;float l=uv.y,q=t*3.2+e.w;
 if(k<.5){/* hangs from a pole along x and swings */float w=sin(q-l*5.+uv.x*1.6)*l;p=vec3(position.x*e.x,-l*e.y*(1.-.03*l),(.10+.13*w)*e.y*l);s=cos(q-l*5.+uv.x*1.6)*l;}
 else if(k<1.5){/* streams away from its pole along x */float w=sin(q*1.5-l*7.);p=vec3(l*e.y,position.x*e.x*(1.-.75*l)-.10*e.y*l*l,w*.10*e.y*l);s=cos(q*1.5-l*7.)*l;}
 else{/* a tube that the wind blows up */float w=6.2832*uv.x,r=e.x*.5*(1.-.5*l);p=vec3(l*e.y,cos(w)*r-.16*e.y*l*l+.05*e.y*l*sin(q*1.4-l*4.),sin(w)*r+.06*e.y*l*sin(q*1.1-l*3.));s=cos(w)*.9;}
 float c=cos(o.w),n=sin(o.w);vec3 W=o.xyz+vec3(c*p.x+n*p.z,p.y,c*p.z-n*p.x);vec4 m=viewMatrix*vec4(W,1.);d=-m.z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform vec3 fog,ink;uniform float near,far;varying vec2 u;varying vec3 a,b;varying float k,s,d;${NOISE}
void main(){vec3 c=a;if(k<.5){float e=.93+.07*sn(vec3(u.x*9.,1.,2.))-.11*sn(vec3(u.x*23.,5.,2.))-.16*abs(u.x-.5)*2.;if(u.y>e)discard;if(sn(vec3(u*vec2(11.,15.),a.r*40.))>.80&&u.y>.35)discard;c=mix(a,b,step(.42,u.x)*step(u.x,.58)*step(u.y,.8));if(min(u.x,1.-u.x)<.05||e-u.y<.025)c=ink;}
 else if(k<1.5){if(min(u.x,1.-u.x)<.07||u.y>.975)c=ink;else c=mix(a,b,step(.5,u.x));}
 else{c=mix(a,b,step(.5,fract(u.y*2.5)));if(abs(fract(u.y*5.)-.5)>.485)c=ink;}
 c*=.42+.16*step(0.,s)+.10*step(.55,s);gl_FragColor=vec4(mix(c,fog,smoothstep(near,far,d)*.85),1.);\n#include <colorspace_fragment>\n}`}));m.frustumCulled=false;SCENE.add(m)};

/* =============== WHAT CARRIES HIM =============== */
const old=new T.Matrix4,v0=V();const RIDES=[];
const ride=(o)=>{const g=o.g;const b=addMover({src:{g,soft:g.soft},x:0,y:-999,z:0,r:0,m:new T.Matrix4,inv:new T.Matrix4,s:1,at:g.boundingSphere});o.body=b;o.aboard=false;RIDES.push(o);return o};
const stands=o=>{const b=o.body;if(!b.r||P.ride||P.gl||P.hide||ST.mode!=='play')return false;if(!P.gr)return o.aboard&&hypot(P.x-b.x,P.z-b.z)<b.r&&P.y>b.y-b.r;return abs(floorOf(b,P.x,P.y,P.z,.6,.6)-P.y)<.5};
const settle=o=>{const{G,body:b}=o;G.updateMatrixWorld();if(hypot(P.x-G.position.x,P.y-G.position.y,P.z-G.position.z)>90){b.r=0;b.y=-999;return}b.m.copy(G.matrixWorld);b.inv.copy(b.m).invert();v0.copy(b.at.center).applyMatrix4(b.m);b.x=v0.x;b.y=v0.y;b.z=v0.z;b.r=b.at.radius};
export const carry=dt=>{const on=RIDES.find(stands);for(const o of RIDES)o.aboard=o===on;let yaw=0;if(on){old.copy(on.body.inv);yaw=on.G.rotation.y}moveLift(dt);moveFerry(dt);for(const o of RIDES)settle(o);
 if(on&&on.body.r){v0.set(P.x,P.y,P.z).applyMatrix4(old).applyMatrix4(on.body.m);const d=on.G.rotation.y-yaw,a=atan2(sin(d),cos(d));P.x=v0.x;P.y=v0.y;P.z=v0.z;P.a+=a;ST.mdir+=a;ST.yaw+=a}};

/* ---- the lift ---- between the square and the cavern. It leaves when he has stood on it for a moment, and comes when he calls it */
let lift,cable;const L_={at:0,to:0,t:0,from:0,wait:0,fresh:true};
export const makeLift=()=>{lift=ride(engine(()=>{const r=LIFT.r;put(new T.CylinderGeometry(r,r*.96,.22,18),W3,K.wood,M4(0,-.11,0));put(new T.TorusGeometry(r,.1,5,24).rotateX(PI/2),STEEL,0,M4(0,-.12,0));for(let i=0;i<5;i++)box(W1,K.wood,(i-2)*.9,-.3,0,.24,.2,sqrtr(r,(i-2)*.9)*2);
  const n=12;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;if(abs(atan2(sin(a),cos(a)))<.62)continue;cyl(W1,K.wood,sin(a)*(r-.12),.55,cos(a)*(r-.12),.06,.06,1.1,6)}for(const y of[.55,1.1]){const P=[];for(let i=0;i<=16;i++){const a=mix(.55,TAU-.55,i/16);P.push(V(sin(a)*(r-.12),y,cos(a)*(r-.12)))}tube(W2,K.wood,P,.055,.055,26,5)}
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4,x=sin(a)*(r-.12),z=cos(a)*(r-.12);box(W1,K.wood,x,1.5,z,.18,3,.18);tube(ROPE,0,[V(x,3,z),V(x*.5,4.1,z*.5),V(0,5.2,0)],.05,.05,5,5)}put(new T.TorusGeometry(.35,.09,6,12),STEEL,0,M4(0,5.45,0));put(new T.ConeGeometry(2.5,1.3,8,1),RUST2,0,M4(0,3.7,0));lantern(0,2.95,0,1.3)},600));
 const g=new T.CylinderGeometry(.07,.07,1,6).translate(0,.5,0);cable=new T.Mesh(g,new T.MeshBasicMaterial({color:'#2a211a'}));cable.frustumCulled=false;SCENE.add(cable);lift.G.position.set(LIFT.x,LIFT.y0,LIFT.z);carryless()};
const sqrtr=(r,x)=>Math.sqrt(max(.01,r*r-x*x))-.1,carryless=()=>{cable.position.set(LIFT.x,lift.G.position.y+5.6,LIFT.z);cable.scale.y=HUB.floor+10.4-cable.position.y};
const send=k=>{if(L_.t>0||L_.at===k)return;L_.from=L_.at;L_.to=k;L_.t=1e-4};
const moveLift=dt=>{const y=[LIFT.y0,LIFT.y1];if(L_.t>0){L_.t=min(1,L_.t+dt/12.5);const e=L_.t*L_.t*(3-2*L_.t);lift.G.position.y=mix(y[L_.from],y[L_.to],e);lift.G.rotation.y=0;if(L_.t>=1){L_.at=L_.to;L_.t=0;L_.wait=0;L_.fresh=!lift.aboard}}
 else if(!lift.aboard){L_.fresh=true;L_.wait=0}else if(L_.fresh&&(L_.wait+=dt)>1.6)send(1-L_.at);carryless()};
const nearLift=y=>abs(P.y-y)<3&&hypot(P.x-LIFT.x,P.z-LIFT.z)<6.5;
const up={text:'Ride up to the winch cavern',go:()=>send(1)},down={text:'Ride down to Chain Square',go:()=>send(0)},call={text:'Call the lift',go:()=>send(1-L_.at)};
export const offer=()=>{if(P.gl||P.ride||L_.t>0)return null;if(lift.aboard)return L_.at?down:up;return nearLift(L_.at?LIFT.y0:LIFT.y1)?call:null};

/* ---- an airship ---- patched cloth over ribs, a wooden boat under it. It looks to +x. Its deck lies at 0 */
const P1=['#b39a70','#8a4a28','#c2ab80','#7a3a20','#a88a60','#94552e'];
export const balloon=(l,r,y,still)=>{const N=12,M=LO.on?6:12;for(let i=0;i<N;i++){const p=[],u=[],ix=[];for(let j=0;j<=M;j++){const t=j/M,x=(t-.5)*l,q=r*Math.pow(max(0,1-(2*t-1)**2),.56)*(t<.5?mix(.92,1,t*2):1);for(const e of[0,.5,1]){const a=(i+e)/N*TAU,b=q*(e===.5?1.035:1);p.push(x,y+cos(a)*b,sin(a)*b);u.push(e,t)}if(j<M){const k=j*3;for(const o of[0,1])ix.push(k+o,k+o+3,k+o+1,k+o+1,k+o+3,k+o+4)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();put(g,P1[(i*5+(i>6))%6],0);}
 fine(()=>{/* patches, sewn on */for(let i=0;i<9;i++){const a=i*2.4+.4,t=.22+(i*.37%.56),q=r*Math.pow(1-(2*t-1)**2,.56)*1.03;put(new T.BoxGeometry(rr(1,2),rr(1,1.9),.09),P1[(i*3+2)%6],0,M4((t-.5)*l,y+cos(a)*q,sin(a)*q,[1,1,1],[PI/2-a+PI/2-PI/2,0,rr(-.3,.3)]))}
  /* rings of rope round it */for(const t of[.2,.38,.62,.8]){const q=r*Math.pow(1-(2*t-1)**2,.56)*1.045;put(new T.TorusGeometry(q,.06,4,24).rotateY(PI/2),ROPE,0,M4((t-.5)*l,y,0))}});
 /* fins at the stern, a cap at the bow */for(let i=0;i<4;i++){const a=i*PI/2+PI/4,g=new T.BoxGeometry(l*.17,r*.95,.12);put(g,i%2?RUST:RUST2,0,M4(-l*.42,y+cos(a)*r*.85,sin(a)*r*.85,[1,1,1],[a,0,0]))}put(new T.SphereGeometry(r*.2,8,6),STEEL,0,M4(l*.485,y,0))};
/* a boat: planks, a rail, a deck. gate: an opening in its rail at the middle of both sides */
export const boat=(l,b,d,o={})=>{const X=[-1,-.92,-.7,-.42,-.16,-.1,.1,.16,.42,.68,.86,.96,1],W=t=>b/2*(t<0?1-.34*abs(t)**2.5:Math.sqrt(max(0,1-t**2.6))+.02),K_=t=>-d*(1-(t>0?t**3:abs(t)**4*.6)),h=t=>.95+(t>0?.9*t**3:.35*t*t),k=K.wood;const rows=(f,c,flip)=>{const p=[],ix=[],u=[],R=X.map(f),n=R[0].length;R.forEach(r=>r.forEach((v,j)=>{p.push(...v);u.push(j,0)}));for(let i=0;i<R.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,e=a+n;flip?ix.push(a,a+1,e,a+1,e+1,e):ix.push(a,e,a+1,a+1,e,e+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();put(g,c,k)};
 const open=t=>abs(t)<.13&&o.gate,top=t=>open(t)?.03:h(t),L=l/2;
 rows(t=>{const w=W(t),q=K_(t),r=[];for(const s of[1,-1]){const a=[[L*t,top(t),s*w*1.0],[L*t,-.1,s*w],[L*t,q*.5,s*w*.86],[L*t,q*.85,s*w*.5],[L*t,q,0]];r.push(...(s>0?a:a.reverse().slice(1)))}return r},o.c??W2,false);
 rows(t=>[[L*t,0,-W(t)+.02],[L*t,0,0],[L*t,0,W(t)-.02]],W3,true);for(const s of[-1,1])rows(t=>[[L*t,top(t),s*(W(t)-.14)],[L*t,0,s*(W(t)-.14)]],W1,s>0);
 for(const s of[-1,1])for(let i=0;i<X.length-1;i++){const a=X[i],c=X[i+1];if(o.gate&&abs((a+c)/2)<.12)continue;const q=V(L*a,top(a),s*(W(a)-.06)),w=V(L*c,top(c),s*(W(c)-.06));if(open(a))q.y=h(a);if(open(c))w.y=h(c);beam(q,w,.2,RUST2,0,.14)}
 {/* stern board */const t=-1,w=W(t),s=new T.Shape([[-w,h(t)],[w,h(t)],[w,-.1],[w*.86,K_(t)*.5],[w*.5,K_(t)*.85],[0,K_(t)],[-w*.5,K_(t)*.85],[-w*.86,K_(t)*.5],[-w,-.1]].map(q=>new T.Vector2(...q)));put(new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false}).rotateY(PI/2),W1,k,M4(-L-.06,0,0))}
 beam(V(-L*.96,K_(-.95)+.05,0),V(L*.5,-d*.98,0),.2,W1);beam(V(L*.5,-d*.95,0),V(L*.99,h(1)*.6,0),.2,W1)};
export const airship=(still=true)=>{const l=15,y=9.2,r=4.7,BL=24;boat(l,5.4,2.2,{gate:1});balloon(BL,r,y);for(const s of[-1,1])for(const x of[-5.6,-2.4,2.4,5.6]){rod(V(x,1,s*2.3*(abs(x)>5?.72:1)),V(x*1.25,y-r*.52,s*r*.80),.05,ROPE,0,4);if(x>0&&x<3)rod(V(x,1,s*2.3),V(-x*1.0,y-r*.55,s*r*.78),.035,ROPE,0,4)}
 /* a cabin at the stern, the burner in the middle, lamps, and a propeller behind */box(W2,K.wood,-5.4,1.05,0,2.6,2.1,3.1);box(W1,K.wood,-5.4,2.2,0,3.0,.2,3.5);for(const s of[-1,1])box(AMBER,K.glow,-5.4,1.35,s*1.57,1.1,.7,.05);put(lathe([[.5,0],[.7,.5],[.4,1.1],[.3,2.2],[.42,2.5],[0,2.5]],9),'#5a4a42',0,M4(0,0,0));put(new T.ConeGeometry(.3,.9,6),'#ffb347',K.glow,M4(0,2.9,0));lantern(6.3,2.4,0,1.3);rod(V(6.6,1.6,0),V(6.3,2.5,0),.05,STEEL,0);lantern(-7.2,2.9,0,1.1);
 const prop=()=>{for(let i=0;i<3;i++)put(new T.BoxGeometry(.1,2.3,.42),W3,K.wood,M4(-8.1,-.2+cos(i*TAU/3)*1.15,sin(i*TAU/3)*1.15,[1,1,1],[i*TAU/3,.5,0]));put(new T.CylinderGeometry(.26,.26,.9,8).rotateZ(PI/2),STEEL,0,M4(-7.9,-.2,0))};still?prop():turning(-8.1,-.2,0,1,5.5,prop)};

/* ---- the ferry ---- it goes round the whole city and waits at the end of the great pier. Who steps on board may ride along */
let ferry,path,F_={t:12};const STOP=34,DOCK=V(314.9,2.02,-38);
const around=()=>{const P_=[];for(let i=0;i<26;i++){const a=PI/2+i/26*TAU,e=edgeR(a)+40+14*sin(a*3),k=i===0||i===25||i===1;if(i===0){P_.push(DOCK);continue}const near=min(i,26-i);P_.push(V(HUB.x+sin(a)*max(e,near<4?314-near*4:0),2+min(near,3)*3.2+5*sin(i*1.1)*(near>3?1:0),HUB.z+cos(a)*e-(near<2?0:0)))}/* straight past the pier */P_[1].set(313,3,-112);P_[25].set(313,3,40);return new T.CatmullRomCurve3(P_,true,'centripetal')};
export const makeFerry=()=>{path=around();path.arcLengthDivisions=600;ferry=ride(engine(()=>airship(false),1500));F_.len=path.getLength();F_.go=F_.len/13;placeFerry(0)};
const placeFerry=u=>{const p=path.getPointAt(u%1),t=path.getTangentAt(u%1),G=ferry.G;G.position.copy(p);G.rotation.set(0,atan2(-t.z,t.x),0)};
const moveFerry=dt=>{if(calm)return;F_.t=(F_.t+dt)%(STOP+F_.go);const q=max(0,F_.t-STOP)/F_.go,w=.06;/* gets going slowly and comes in slowly */const s=q<w?q*q/(2*w):q>1-w?1-w-(1-q)**2/(2*w):q-w/2,u=s/(1-w);placeFerry(min(.999999,u));ferry.G.position.y+=.05*sin(ST.time*.8);F_.still=q===0};
/* seconds until it leaves, or null while it is away */
export const ferryAt=()=>F_.t<STOP?STOP-F_.t:null;

/* =============== IN THE AIR =============== glider pilots with wings like bats, and small boats with wings */
const wing=(s,w,d,c,c2)=>{const s_=new T.Shape(),R=[[0,.5],[w*.42,.62],[w,.05],[w*.82,-.28],[w*.66,-.18],[w*.56,-.62],[w*.40,-.40],[w*.27,-.82],[w*.14,-.55],[0,-.72]];R.forEach(([x,z],i)=>i?s_.lineTo(x*s,z*d):s_.moveTo(x*s,z*d));put(new T.ExtrudeGeometry(s_,{depth:.05,bevelEnabled:false}).rotateX(PI/2),c,0,M4(0,0,0,[1,1,1],[0,0,s*.10]));for(const[x,z]of[[.97,.05],[.56,-.6],[.27,-.8]])beam(V(s*.12,.02,d*.42),V(s*w*x,.02+w*x*.10,z*d),.055,c2,0);beam(V(0,.05,d*.5),V(s*w*.42,.05+w*.042,d*.62),.07,c2,0);beam(V(s*w*.42,.05+w*.042,d*.62),V(s*w,w*.1,.05*d),.06,c2,0)};
const glider=()=>{for(const s of[-1,1])wing(s,3.2,1.5,s>0?'#7a3320':'#6e2c1c','#2a1c16');/* the pilot hangs under it */put(new T.SphereGeometry(.15,8,6),'#c99a78',0,M4(0,-.36,.78));put(new T.SphereGeometry(.17,8,6),'#5a2418',0,M4(0,-.33,.72));tube('#7a3a22',0,[V(0,-.42,.6),V(0,-.45,.2),V(0,-.46,-.2)],.19,.15,5,7);for(const s of[-1,1]){tube('#3a3030',0,[V(s*.09,-.47,-.15),V(s*.11,-.5,-.6),V(s*.10,-.46,-1.05)],.09,.06,4,6);tube('#7a3a22',0,[V(s*.18,-.42,.5),V(s*.36,-.38,.7),V(s*.42,-.12,.72)],.06,.045,4,6)}beam(V(-.6,-.1,.72),V(.6,-.1,.72),.05,'#2a1c16',0)};
const wingBoat=()=>{at(0,0,0,-PI/2,()=>boat(5.4,1.7,.8,{c:W2}));for(const s of[-1,1])at(s*.7,.9,.3,0,()=>wing(s,4.6,2.3,s>0?CREAM:'#b8a27a','#3a2a20'));at(0,.9,-2.5,0,()=>{for(const s of[-1,1])wing(s,1.5,1,RUST2,'#3a2a20')});for(const[z,c]of[[.6,'#7a3a22'],[-.8,'#4a5260']]){put(new T.CapsuleGeometry(.2,.5,3,7),c,0,M4(0,.75,z));put(new T.SphereGeometry(.15,8,6),'#c99a78',0,M4(0,1.25,z));put(new T.SphereGeometry(.165,8,6),c,0,M4(0,1.28,z-.04))}lantern(0,.95,2.75,.9)};
const FLY=[];const flock=(f,L,far)=>{const[g,h]=model(f),p=paint(),a=new T.InstancedMesh(g,p.a,L.length),b=new T.InstancedMesh(h,p.b,L.length);b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;SCENE.add(a,b);FLY.push({a,b,L,far})};
export const makeFlyers=()=>{flock(glider,[[250,26,-34,46,1,.9,.16],[250,34,-34,60,-1,.1,.14],[296,18,-40,40,1,3.0,.19],[250,44,20,70,-1,4,.13],[10,24,-36,52,1,2,.16],[-40,-14,-20,62,-1,5,.13],[40,36,60,60,1,1,.13],[150,10,70,44,-1,2.5,.18]]);flock(wingBoat,[[260,12,-38,92,1,.6,.11],[30,-16,-20,112,-1,2.6,.085],[-40,14,110,90,1,4.4,.10],[270,46,-60,120,-1,5.2,.085]])};
const M=new T.Matrix4,q0=new T.Quaternion,e0=new T.Euler,one=V(1,1,1);
export const move=(dt,cp)=>{const t=calm?4:ST.time;time.value=calm?0:ST.time%3600;for(const o of MODELS){const c=o.at.center,d=hypot(c.x+o.G.position.x-cp.x,c.y+o.G.position.y-cp.y,c.z+o.G.position.z-cp.z);o.G.visible=d-o.at.radius<o.far;o.i.visible=d<o.far*.5}
 for(const f of FLY){f.L.forEach(([x,y,z,r,s,ph,w],i)=>{const a=ph+t*w*s*.9,R=r*(1+.22*sin(a*2+ph)),b=a+.02*s,R2=r*(1+.22*sin(b*2+ph)),X=x+sin(a)*R,Z=z+cos(a)*R,Y=y+5*sin(t*.31+ph*3),dx=x+sin(b)*R2-X,dz=z+cos(b)*R2-Z;e0.set(-.06*cos(t*.31+ph*3),atan2(dx,dz),-s*(.34+.1*sin(t*.5+ph)),'YXZ');M.compose(v0.set(X,Y,Z),q0.setFromEuler(e0),one);f.a.setMatrixAt(i,M)});f.a.instanceMatrix.needsUpdate=true}};
