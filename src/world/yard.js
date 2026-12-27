/* The training yard on the meadow by the sky harbour: straw men and one giant of wood, to try fighting on.
   They stand on springs, can be dragged about, fall over when they have had enough, and get up again. Nobody is hurt.
   FOES is the list of everything that can be hit. When monsters come they join it */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST,P} from './state.js';
import {PI,sin,cos,abs,min,max,hypot,ss,V} from './palette.js';
import {H} from './land.js';
import {S,mat,inkM,cam} from './ink.js';
import {inkShell,put,box,cyl,lathe,tube,flat,M4} from './kit.js';
import {mkVar,place} from './instancing.js';
import {WD} from './blocks.js';

export const YARD={x:207,z:-119,r:12.5};
export const FOES=[];
/* a decoy that draws them away from him, for as long as it stands: {x,y,z,t} */
export const LURE={on:null};

const STR='#e8c052',STR2='#cfa23c',SACK='#e2c896',ROPE='#8a5a34',RED='#c2303c',IRON='#59606e';
const build=f=>{const o=ST.bin,b=ST.base;ST.bin=[];ST.base=new T.Matrix4();f();const g=mergeGeometries(ST.bin),h=inkShell(ST.bin);ST.bin=o;ST.base=b;return[g,h]};
/* 1.9 m high, z is his front */
const straw=()=>{cyl(WD,3,0,.45,0,.075,.09,1.1,7);put(lathe([[.17,.66],[.29,.80],[.25,1.02],[.33,1.24],[.30,1.42],[.12,1.52]],9,true),STR,0);
 for(const s of[1,-1]){put(new T.CylinderGeometry(.075,.10,.62,7).rotateZ(PI/2),STR2,0,M4(s*.50,1.36,0));put(new T.ConeGeometry(.15,.26,7,1,true).rotateZ(s*PI/2),STR,0,M4(s*.90,1.36,0));put(new T.TorusGeometry(.10,.025,5,9).rotateY(PI/2),ROPE,0,M4(s*.76,1.36,0))}
 for(const[y,r]of[[1.02,.265],[.74,.24]])put(new T.TorusGeometry(r,.03,5,12).rotateX(PI/2),ROPE,0,M4(0,y,0));
 put(new T.SphereGeometry(.21,10,8),SACK,0,M4(0,1.72,0,[1,1.1,.95]));put(new T.TorusGeometry(.13,.03,5,10).rotateX(PI/2),ROPE,0,M4(0,1.52,0));
 for(const s of[1,-1])for(const q of[.8,-.8])box('#2a2230',0,s*.08,1.76,.185,.026,.10,.03,0,0,q);box('#2a2230',0,0,1.64,.185,.13,.022,.03);
 put(new T.ConeGeometry(.12,.34,6),STR2,0,M4(.05,1.99,-.02,[1,1,1],[0,0,-.3]));
 for(const[r,c,z]of[[.19,'#fff3d6',.30],[.13,RED,.315],[.06,'#fff3d6',.33]])put(new T.CylinderGeometry(r,r,.03,14).rotateX(PI/2),c,0,M4(0,1.22,z))};
/* 5.6 m high: logs, barrels and iron bands */
const giant=()=>{for(const s of[1,-1]){cyl(WD,3,s*.75,.95,0,.38,.46,2.1,8);box('#6b4a30',3,s*.75,.14,.18,.95,.34,1.4);put(new T.TorusGeometry(.42,.07,5,12).rotateX(PI/2),IRON,0,M4(s*.75,1.5,0));
  cyl('#a8703c',3,s*2.0,2.75,.25,.36,.30,2.0,8);put(new T.TorusGeometry(.36,.07,5,12).rotateX(PI/2),IRON,0,M4(s*2.0,2.0,.25));put(new T.SphereGeometry(.62,9,7),'#8d9099',2,M4(s*2.0,1.45,.3));put(new T.SphereGeometry(.60,9,7),'#a8703c',3,M4(s*1.72,3.9,0));
  put(new T.ConeGeometry(.17,.85,6),'#efe3c4',0,M4(s*.72,5.45,0,[1,1,1],[0,0,-s*.55]));box('#ff9a2e',5,s*.27,4.86,.60,.26,.13,.08,0,0,-s*.25)}
 put(lathe([[.75,1.75],[1.25,2.3],[1.42,3.1],[1.28,3.9],[.8,4.35]],10,true),'#b87a42',3);for(const[y,r]of[[2.35,1.30],[3.75,1.36]])put(new T.TorusGeometry(r,.09,5,18).rotateX(PI/2),IRON,0,M4(0,y,0));
 put(lathe([[.5,4.3],[.66,4.6],[.62,5.1],[.4,5.4]],9,true),'#c9874a',3);box('#2a2230',0,0,4.5,.60,.62,.12,.08);for(let i=-2;i<=2;i++)box('#efe3c4',0,i*.12,4.50,.63,.07,.12,.06);
 for(const[r,c,z]of[[.62,'#fff3d6',1.36],[.42,RED,1.40],[.2,'#fff3d6',1.44]])put(new T.CylinderGeometry(r,r,.08,18).rotateX(PI/2),c,0,M4(0,3.05,z))};

const pair=(f,n)=>{const[g,h]=build(f),a=new T.InstancedMesh(g,mat,n),b=new T.InstancedMesh(h,inkM,n);b.instanceMatrix=a.instanceMatrix;a.instanceMatrix.setUsage(T.DynamicDrawUsage);a.castShadow=a.receiveShadow=true;a.frustumCulled=b.frustumCulled=false;a.visible=b.visible=false;S.add(a,b);return[a,b]};
/* right, ahead, as seen from where he arrives */
const AT=[[-2.6,-1.2],[.6,-2.4],[3.6,-.6],[-5.4,1.6],[-1.4,2.6],[2.2,1.9],[6.0,2.4]],SMALL=pair(straw,AT.length),BIG=pair(giant,1);
const add=(x,z,o)=>{const y=H(x,z);FOES.push({x,y,z,hx:x,hz:z,a:0,r:.42,h:1.9,mid:1.2,big:false,hp:6,max:6,lx:0,lz:0,vx:0,vz:0,sx:0,sz:0,up:0,vy:0,down:0,rest:9,pull:null,mesh:SMALL,i:0,chips:0,...o})};
AT.forEach(([x,z],i)=>add(YARD.x+x,YARD.z-z,{i,a:(i*.7)%1-.5}));add(YARD.x+.6,YARD.z-7.4,{mesh:BIG,big:true,r:1.35,h:5.6,mid:3.0,hp:40,max:40,chips:1,a:0});

/* ---- the yard itself: posts with ropes, and two banners with a raven ---- */
{const POST=mkVar(()=>{cyl(WD,3,0,.55,0,.10,.13,1.5,7);put(new T.SphereGeometry(.13,7,5),RED,0,M4(0,1.34,0));tube(ROPE,0,[V(0,1.05,0),V(1.6,.72,0),V(3.2,1.05,0)],.035,.035,8,5)},null,70,150);
 const BAN=mkVar(()=>{cyl(WD,3,0,2.2,0,.08,.11,5.2,7);box(WD,3,.62,4.45,0,1.5,.09,.09);const s=new T.Shape([[-.02,0],[1.18,0],[1.18,-2.3],[.58,-1.85],[-.02,-2.3]].map(p=>new T.Vector2(...p)));put(new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),RED,0,M4(.04,4.42,-.025));
  const r=new T.Shape([[0,.42],[.10,.30],[.50,.44],[.42,.10],[.24,-.04],[.12,-.08],[.10,-.34],[0,-.24],[-.10,-.34],[-.12,-.08],[-.24,-.04],[-.42,.10],[-.50,.44],[-.10,.30]].map(p=>new T.Vector2(...p)));put(new T.ExtrudeGeometry(r,{depth:.11,bevelEnabled:false}),'#1b1d2b',0,M4(.62,3.45,-.055))},null,110,220);
 const N=20,R=YARD.r;for(let i=0;i<N;i++){/* the way in is on the side of the path */if(i===N-1||i===0)continue;const q=(i-.5)/N*PI*2+PI/2,p=(i+.5)/N*PI*2+PI/2,x=YARD.x-cos(q)*R,z=YARD.z+sin(q)*R,X=YARD.x-cos(p)*R,Z=YARD.z+sin(p)*R;place(POST,x,H(x,z),z,Math.atan2(-(Z-z),X-x),hypot(X-x,Z-z)/3.2)}
 {const p=(N-1.5)/N*PI*2+PI/2,x=YARD.x-cos(p)*R,z=YARD.z+sin(p)*R;for(const s of[1,-1]){const bx=YARD.x+s*abs(x-YARD.x);place(BAN,bx-s*0-.62,H(bx,z),z,0,1)}}}

/* ---- hits ---- dx, dz: which way the blow goes, f: how hard, 1 is an ordinary one */
export const hitFoe=(o,dmg,dx,dz,f=1)=>{if(o.down)return false;const k=o.big?.5:1;o.vx+=dx*5.4*f*k;o.vz+=dz*5.4*f*k;if(!o.big){o.sx+=dx*1.9*f;o.sz+=dz*1.9*f;if(f>1.4)o.vy=2.4*f}o.rest=0;o.hp-=dmg;if(o.hp<=0){o.down=o.big?3.4:2.6;o.fx=dx;o.fz=dz}return true};
/* near enough to be seen as an opponent. Gives the best one: close, and where he looks (a). small: 1 only small ones, 2 only big ones */
export const aimAt=(x,y,z,R,a,cone=PI,small=0)=>{let b=null,s=1e9;for(const o of FOES){if(o.down||small===1&&o.big||small===2&&!o.big)continue;const dx=o.x-x,dz=o.z-z,d=hypot(dx,dz)-o.r;if(d>R||abs(o.y-y)>R*.7+3)continue;const q=abs(Math.atan2(sin(Math.atan2(dx,dz)-a),cos(Math.atan2(dx,dz)-a)));if(q>cone&&d>1.2)continue;const k=d+q*R*.38;if(k<s){s=k;b=o}}return b};

const M=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),ax=V(0,0,0),up=V(0,1,0),p=V(0,0,0),one=V(1,1,1);let seen=false;
export const moveFoes=dt=>{const d=hypot(cam.position.x-YARD.x,cam.position.z-YARD.z),on=d<130;for(const m of[...SMALL,...BIG])m.visible=on;if(!on){seen=false;return}
  dt=min(dt,.04);let live=!seen;seen=true;
  for(const o of FOES){if(!o.mesh)continue;const moving=abs(o.lx)+abs(o.lz)+abs(o.vx)+abs(o.vz)+abs(o.sx)+abs(o.sz)>.004||o.up>0||o.vy||o.down||o.pull||hypot(o.x-o.hx,o.z-o.hz)>.02;if(!moving)continue;live=true;o.rest+=dt;
   /* it leans on a spring. Lying down it leans all the way over */
   const w=o.big?5.2:9.5,z=o.big?.16:.15,L=o.down>.55?1.42:0,tx=L*(o.fx||0),tz=L*(o.fz||0),s=o.down>.55?.55:z;o.vx+=((tx-o.lx)*w*w-2*s*w*o.vx)*dt;o.vz+=((tz-o.lz)*w*w-2*s*w*o.vz)*dt;o.lx+=o.vx*dt;o.lz+=o.vz*dt;const l=hypot(o.lx,o.lz),top=L?1.5:.95;if(l>top){o.lx*=top/l;o.lz*=top/l;o.vx*=.5;o.vz*=.5}
   if(o.down&&(o.down-=dt)<=0){o.down=0;o.hp=o.max;o.vy=o.big?0:3.2}
   if(!o.pull){const E=Math.exp(-dt*4);o.x+=o.sx*dt;o.z+=o.sz*dt;o.sx*=E;o.sz*=E;
    /* left alone for a while it hops back to its place */
    const hx=o.hx-o.x,hz=o.hz-o.z,h=hypot(hx,hz);if(!o.down&&o.rest>3.5&&h>.02){if(o.up<=0&&!o.vy&&h>.3)o.vy=2.6;const v=min(h/dt,o.up>0?3.4:.8);o.x+=hx/h*v*dt;o.z+=hz/h*v*dt}
    if(o.vy||o.up>0){o.vy-=13*dt;o.up+=o.vy*dt;if(o.up<=0){o.up=0;if(o.vy<-1.5&&!o.big){o.vx+=(Math.random()-.5)*2;o.vz+=(Math.random()-.5)*2}o.vy=0}}}
   o.y=H(o.x,o.z)+o.up}
  /* he does not walk through them */
  if(P.gr&&!P.act&&!P.ride&&ST.mode==='play')for(const o of FOES){if(o.down||abs(P.y-o.y)>1.6)continue;const dx=P.x-o.x,dz=P.z-o.z,h=hypot(dx,dz),r=o.r+.28;if(h<r&&h>.01){P.x+=dx/h*(r-h);P.z+=dz/h*(r-h);if(!o.big&&P.v>2){o.vx-=dx/h*P.v*.12;o.vz-=dz/h*P.v*.12;o.rest=0}}}
  if(!live)return;for(const o of FOES){if(!o.mesh)continue;const l=hypot(o.lx,o.lz);q.setFromAxisAngle(up,o.a);if(l>1e-4)q.premultiply(q2.setFromAxisAngle(ax.set(o.lz/l,0,-o.lx/l),l));o.mesh[0].setMatrixAt(o.i,M.compose(p.set(o.x,o.y,o.z),q,one))}
  SMALL[0].instanceMatrix.needsUpdate=BIG[0].instanceMatrix.needsUpdate=true};
