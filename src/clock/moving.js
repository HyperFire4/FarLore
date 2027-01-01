/* All that moves and is solid: trains, the lift, the turning quarter, the titan's head. Whoever stands on one of them is taken along.
   And the turning wheels of the machine, which are copies of a few shapes */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {S,mat,inkM,cam} from '../world/ink.js';
import {buildGeo} from '../world/instancing.js';
import {coarse,farInk} from '../world/far.js';
import {imesh,fwd,view} from '../world/kit.js';
import {addMover,floorOf} from '../world/collide.js';
import {K,low,gear,BRASS,BRASS2,BRASS3,IRON,IRON2,COPP,V,M4,PI,sin,cos,abs,min,max,hypot,atan2,TAU} from './kit.js';

export const ACT=[];
/* f builds it round its own origin. o.swap: beyond this its simple form is drawn, o.far: beyond this nothing. o.solid: false for things out of reach. o.near: how close he must be for it to be solid */
export const actor=(f,o={})=>{const[g,h]=buildGeo(f),G=new T.Group(),a=new T.Mesh(g,mat),b=new T.Mesh(h,inkM);a.castShadow=a.receiveShadow=true;g.computeBoundingSphere();h.boundingSphere=g.boundingSphere.clone();const r=g.boundingSphere.radius;const hi=[a,b];let lo=null;if(o.swap){const q=o.low?buildGeo(low(f)):coarse(g,h,o.cell??max(.2,r*.02));if(q?.[1]){const c=new T.Mesh(q[0],mat),d=new T.Mesh(q[1],farInk);q[0].computeBoundingSphere();q[1].boundingSphere=q[0].boundingSphere.clone();c.castShadow=c.receiveShadow=true;lo=[c,d]}}
 for(const m of[...hi,...(lo??[])])G.add(m);S.add(G);const x={G,hi,lo,swap:o.swap??1e9,far:o.far??3000,near:o.near??90,on:false};
 if(o.solid!==false){const src={g,soft:g.soft};x.body=addMover({src,x:0,y:-999,z:0,r:0,m:new T.Matrix4,inv:new T.Matrix4,s:1,at:g.boundingSphere})}ACT.push(x);return x};
const c0=V(),old=new T.Matrix4,fw=V(),f0=V();
const solid=(o,all)=>{const{G,body:b}=o;G.updateMatrixWorld();const d=G.getWorldPosition(c0).distanceTo(cam.position),near=d-(b?.at.radius??0)<o.swap;for(const m of o.hi)m.visible=near||!o.lo;if(o.lo)for(const m of o.lo)m.visible=!near;if(o.show!==false)G.visible=d-(b?.at.radius??0)<o.far;if(!b)return;const s=G.scale.x;c0.copy(b.at.center).applyMatrix4(G.matrixWorld);if(!all&&(o.show===false||o.ghost||hypot(P.x-c0.x,P.y-c0.y,P.z-c0.z)>o.near+b.at.radius)){b.r=0;b.y=-999;return}b.m.copy(G.matrixWorld);b.inv.copy(b.m).invert();b.s=s;b.x=c0.x;b.y=c0.y;b.z=c0.z;b.r=b.at.radius*s};
const stands=o=>{const b=o.body;if(!b?.r||P.ride||P.swim||P.gl||P.hide||ST.mode!=='play')return false;if(hypot(P.x-b.x,P.z-b.z)>b.r+1)return false;if(!P.gr)return o.on&&P.y>b.y-b.r&&P.y<b.y+b.r+4;return abs(floorOf(b,P.x,P.y,P.z,.6,.6)-P.y)<.5};
/* go: moves them all */
export const carryAll=go=>{const on=ACT.find(stands);for(const o of ACT)o.on=o===on;if(on){old.copy(on.body.inv);fw.set(0,0,1).transformDirection(on.G.matrixWorld)}
 go();for(const o of ACT)solid(o);
 if(on&&on.body.r){c0.set(P.x,P.y,P.z).applyMatrix4(old).applyMatrix4(on.body.m);f0.set(0,0,1).transformDirection(on.G.matrixWorld);const d=atan2(f0.x,f0.z)-atan2(fw.x,fw.z),a=atan2(sin(d),cos(d));P.x=c0.x;P.y=c0.y;P.z=c0.z;P.a+=a;ST.mdir+=a;ST.yaw+=a}return on};
export const aboard=o=>o.on;

/* ---- wheels ---- type, place, scale, speed in turns a minute, which way their axle points */
let TY=[];const SP=[];
export const spin=(t,x,y,z,s,v,o={})=>{const q=new T.Quaternion().setFromEuler(new T.Euler(o.rx??0,o.ry??0,0,'YXZ'));SP.push({t,p:V(x,y,z),s,v:v*TAU/60,a:o.a??0,q,R:s*(o.R??1.1),d:0})};
/* a wheel which takes the other along: its speed and phase follow from the number of teeth */
export const TEETH=[24,16,32];
const makeTypes=()=>{const f=[()=>gear(1,24,.16,BRASS,{sp:6,d:.11}),()=>gear(1,16,.2,IRON2,{sp:4,d:.16,k:K.iron,c2:BRASS2,rim:.2}),()=>gear(1,32,.12,BRASS2,{sp:8,d:.08,rim:.13,c2:BRASS3})];TY=f.map((q,i)=>{const n=max(1,SP.filter(s=>s.t===i).length);const mk=(g,h)=>{const a=imesh(g,mat,n),b=imesh(h,inkM,n);b.instanceMatrix=a.instanceMatrix;a.castShadow=a.receiveShadow=true;a.frustumCulled=b.frustumCulled=false;return[a,b]};return{hi:mk(...buildGeo(q)),lo:mk(...buildGeo(low(q)))}})};
export const wheelsReady=()=>{makeTypes();turnWheels(0,1)};
const m=new T.Matrix4,r=new T.Quaternion,ax=V(0,0,1),sc=V();
/* k: how fast the machine runs, 1 as always */
export const turnWheels=(dt,k)=>{const c=cam.position,n=TY.map(()=>[0,0]);for(const o of SP){o.a=(o.a+o.v*dt*k)%(TAU*9);const dx=o.p.x-c.x,dy=o.p.y-c.y,dz=o.p.z-c.z,d=hypot(dx,dy,dz);if(o.s<d*.0022||d>40+o.R&&dx*fwd.x+dy*fwd.y+dz*fwd.z<d*view.k-o.R*2)continue;const l=d<12+o.s*13?0:1,I=TY[o.t][l?'lo':'hi'][0];r.setFromAxisAngle(ax,-o.a).premultiply(o.q);m.compose(o.p,r,sc.setScalar(o.s));m.toArray(I.instanceMatrix.array,16*n[o.t][l]++)}
 TY.forEach((t,i)=>['hi','lo'].forEach((q,l)=>{for(const x of t[q]){x.count=n[i][l];x.visible=x.count>0}t[q][0].instanceMatrix.needsUpdate=true}))};
