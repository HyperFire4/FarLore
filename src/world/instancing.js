/* A few building designs, placed many times */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST} from './state.js';
import {PI,sin,cos,min,max,hypot,rnd,rr,pick,V} from './palette.js';
import {PZ,TREES,H} from './land.js';
import {trail} from './wild.js';
import {cam,sun,mat,inkM} from './ink.js';
import {inkShell,softMap,M4,put,box,flat,clump,imesh,fwd,greens,FOL,put16,grow,view} from './kit.js';
import {lamps,block,wall} from './solids.js';
import {coarse,farInk} from './far.js';
import {tree,RO,RC,LD,house,tower,pavilion,lantern} from './blocks.js';

/* =============== INSTANCED BUILDINGS: a few designs, placed many times =============== */
const buildGeo=f=>{const o=ST.bin,b=ST.base,id=import.meta.env.DEV?globalThis.AUD?.open():0;ST.bin=[];ST.base=new T.Matrix4();ST.NC=true;f();ST.NC=false;const g=mergeGeometries(ST.bin);g.soft=softMap(ST.bin);const h=inkShell(ST.bin);ST.bin=o;ST.base=b;if(id){globalThis.AUD.close();g.aud=id}return[g,h]};
const VARS=[];const mkVar=(f,low,nd,fd)=>{const[g,h]=buildGeo(f),v={g,h,nd,fd,list:[]};if(low)[v.lg,v.lh]=buildGeo(low);VARS.push(v);return v};
const place=(v,x,y,z,ry,s)=>v.list.push({x,y:y+4*s,z,s,m:M4(x,y,z,[s,s,s],[0,ry,0])});
const finishVars=()=>{for(const v of VARS){const n=max(1,v.list.length);v.near=imesh(v.g,mat,n);v.nearI=imesh(v.h,inkM,n);v.near.castShadow=v.near.receiveShadow=true;shadeOnly(v.near);v.nearI.instanceMatrix=v.near.instanceMatrix;if(v.lg){v.far=imesh(v.lg,mat,n);v.farI=imesh(v.lh,inkM,n);v.farI.instanceMatrix=v.far.instanceMatrix}
 /* between near and far: the real thing with its smallest corners merged, so beams, windows and doors stay in view */
 const N=v.g.attributes.position.count/3;if(v.lg&&N>500&&v.list.length&&v.nd>=60){v.g.computeBoundingSphere();const c=v.cell??(N>5000?.28:.24),q=coarse(v.g,v.h,c),l=coarse(v.g,v.h,c*1.9);if(!q||!l?.[1])continue;if(N>5000)v.nd=min(v.nd,56);v.md=MID;v.mid=imesh(q[0],mat,n);v.midI=imesh(l[1],farInk,n);v.midI.instanceMatrix=v.mid.instanceMatrix;v.mid.castShadow=v.mid.receiveShadow=true;shadeOnly(v.mid)}}};
/* only what stands where shadows are drawn takes part in the shadow pass. Those come first in the list: sh says how many */
const shadeOnly=m=>{m.onBeforeShadow=()=>{m.all=m.count;m.count=m.sh??m.count};m.onAfterShadow=()=>{m.count=m.all}};
const shaded=(o,r)=>{const dx=o.x-sun.target.position.x,dz=o.z-sun.target.position.z;return dx*dx+dz*dz<(70+r)*(70+r)};
const LINE=270,MID=210,restN=[],restF=[],restM=[];
const sortVars=()=>{const c=cam.position;for(const v of VARS){let n=0,f=0,q=0;restN.length=restF.length=restM.length=0;const a=v.near.instanceMatrix.array,b=v.far?.instanceMatrix.array,e=v.mid?.instanceMatrix.array;for(const o of v.list){const dx=o.x-c.x,dy=o.y-c.y,dz=o.z-c.z,d=hypot(dx,dy,dz);if(d>45&&dx*fwd.x+dy*fwd.y+dz*fwd.z<d*view.k-22)continue;if(d<v.nd){o.k=v.far?1:grow(d,v.nd);if(shaded(o,8))put16(a,n++,o.m.elements,o.k);else restN.push(o)}else if(e&&d<v.md){if(shaded(o,8))put16(e,q++,o.m.elements);else restM.push(o)}else if(b&&d<v.fd){if(d<LINE)b.set(o.m.elements,f++*16);else {o.k=grow(d,v.fd);restF.push(o)}}}
 v.near.sh=n;for(const o of restN)put16(a,n++,o.m.elements,o.k);v.near.count=v.nearI.count=n;if(n)v.near.instanceMatrix.needsUpdate=true;if(e){v.mid.sh=q;for(const o of restM)put16(e,q++,o.m.elements);v.mid.count=v.midI.count=q;v.mid.visible=v.midI.visible=q>0;if(q)v.mid.instanceMatrix.needsUpdate=true}if(b){/* far away the outline is thinner than a pixel */v.farI.count=f;for(const o of restF)put16(b,f++,o.m.elements,o.k);v.far.count=f;if(f)v.far.instanceMatrix.needsUpdate=true}}};
/* simple stand-ins for far away */
const lowHouse=L=>()=>{let Y=.6;box('#a99f92',0,0,-1.6,0,L.w+1,4.4,L.d+1);for(let i=0;i<L.f;i++){const k=1-i*.13,W=L.w*k,D=L.d*k;box(L.wa,0,0,Y+1.55,0,W,3.1,D);for(const q of[-.26,.26])for(const[x,z,r]of[[q*W,D/2+.06,0],[q*W,-D/2-.06,PI],[W/2+.06,q*D,PI/2],[-W/2-.06,q*D,-PI/2]])put(new T.PlaneGeometry(1,1.5),'#ffc94a',5,M4(x,Y+1.75,z,[1,1,1],[0,r,0]));Y+=3.1;if(i<L.f-1){put(flat(new T.CylinderGeometry(W*.6,W*1.02,1.1,4,1,true,PI/4)),L.ro,0,M4(0,Y+.1,0,[1,1,D/W]));Y+=.35}}put(flat(new T.CylinderGeometry(W2(L)*.36,W2(L)*1.06,1.7,4,1,true,PI/4)),L.ro,0,M4(0,Y+.7,0,[1,1,L.d/L.w]));put(flat(new T.ConeGeometry(W2(L)*.36,3.6,4,1,true,PI/4)),L.ro,0,M4(0,Y+3.3,0,[1,1,L.d/L.w]))},W2=L=>L.w*(1-(L.f-1)*.13);
const HV=[],TV=[],PVs=[];
for(let i=0;i<14;i++){const f=[1,2,2,3,2,3,1,2,3,2,2,3,2,3][i];const v=mkVar(()=>house(0,0,0,0,1,{f,free:1,c:i%5===4?pick(RC):undefined}),null,88,900);v.L={...LD};[v.lg,v.lh]=buildGeo(lowHouse(v.L));HV.push(v)}
for(let i=0;i<4;i++){const h=[14,17,20,24][i],c=[RO[0],RC[0],RC[1],RC[2]][i];TV.push(mkVar(()=>tower(0,0,0,1,c,h),()=>{put(new T.CylinderGeometry(2.4,3,h+4,8),'#cdb48a',0,M4(0,h/2-2,0));put(flat(new T.CylinderGeometry(3.3,3.3,1,8)),'#8a6b45',0,M4(0,h+.2,0));put(flat(new T.ConeGeometry(4,8,8)),c,0,M4(0,h+6.6,0))},110,1000))}
for(const c of RC)PVs.push(mkVar(()=>pavilion(0,0,0,1.1,c,{walls:'#f7d08c'}),()=>{put(new T.CylinderGeometry(3.7,4,7,8),'#f7d08c',0,M4(0,3.5,0));put(new T.SphereGeometry(3.4,10,5,0,6.3,0,PI/2),c,0,M4(0,7.6,0,[1,1.15,1]))},95,800));
const TRK=[0,1,2].map(()=>mkVar(()=>tree(0,0,0,1),()=>put(new T.CylinderGeometry(.35,.7,7,5),'#7a4a2c',0,M4(0,3,0)),60,900));
const LMP=mkVar(()=>lantern(0,0,0,3.6),()=>{put(new T.CylinderGeometry(.08,.12,4,4,1,true),'#4a3426',0,M4(0,1.6,0));put(new T.OctahedronGeometry(.42,0),'#ffbf57',5,M4(.7,3.4,0))},60,360);
const putTree=(x,z,s,cs=greens)=>{const y=H(x,z),f=FOL.length,v=VARS.map(v=>v.list.length);place(pick(TRK),x,y,z,rnd()*6,s);for(let i=0;i<4;i++){const a=i*1.6+rnd()*.5;clump(x+cos(a)*2.9*s,y+(6.9+rnd())*s,z+sin(a)*2.9*s,rr(2.2,2.9)*s,pick(cs))}clump(x,y+8.4*s,z,3.1*s,pick(cs));clump(x+.6*s,y+9.7*s,z-.4*s,2*s,pick(cs));if(trail(x,z)<2){FOL.length=f;VARS.forEach((q,i)=>q.list.length=v[i])}else block(x,z,.7*s)};
const putLamp=(x,z)=>{const y=H(x,z);place(LMP,x,y,z,0,1);lamps.push(V(x+.7,y+3.4,z));block(x,z,.2)};
/* front steps: 1 to 11 risers of .3. The top step meets the floor, blocks run deep into the ground */
/* each place gets its own set, in its own stone. Gives back seat and settle */
const mkGround=(C1='#a99f92',C2='#b5aa9a')=>{
const FLIGHT=Array.from({length:11},(_,n)=>mkVar(()=>{for(let i=0;i<=n;i++){const t=-.3*i-.02,b=-.3*(n+1)-2.4;box(i%2?C2:C1,2,0,(t+b)/2,.18+i*.36,1.9,t-b,.38)}},null,140,140));
/* extra stone under a house whose downhill side would hang in the air */
const BASEB=mkVar(()=>box(C1,2,0,-.5,0,1,1,1),null,900,900),BASER=mkVar(()=>put(new T.CylinderGeometry(1,1.03,1,18),C1,2,M4(0,-.5,0)),null,900,900);BASEB.air=BASER.air=true;
/* find a floor height for a footprint. hz is the front edge, dx where the door is. Returns null when the slope is too steep to build on */
const seat=(x,z,ry,hx,hz,dx=0)=>{const c=cos(ry),s=sin(ry),w=(u,v)=>H(x+u*c+v*s,z-u*s+v*c);let mn=1e9,mx=-1e9;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const h=w(hx*i/2,hz*j/2);mn=min(mn,h);mx=max(mx,h)}
 let F=w(dx,hz+.8),f=max(F+.3,mx-1);if(f-F>2.4)f=max(F+2.4,mx-2);if(f-F>3.3||mx-f>2.05)return null;F=w(dx,hz+.3+(f-F)*1.2);return{f,F,mn,steps:max(0,Math.round((f-F)/.3)-1)}};
const settle=(o,x,z,ry,hx,hz,dx,deep,round)=>{const c=cos(ry),s=sin(ry);if(o.steps>0)place(FLIGHT[min(10,o.steps-1)],x+dx*c+hz*s,o.f,z-dx*s+hz*c,ry,1);
 if(o.mn<o.f-deep+.3){const h=deep-.4,top=o.f-h,dp=top-o.mn+.8,m=new T.Matrix4().compose(V(x,top,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),round?V(hx,dp,hx):V(hx*2+.16,dp,hz*2+.16));(round?BASER:BASEB).list.push({x,y:top,z,s:1,m});if(round)block(x,z,hx,top,-99,1);else wall(x,z,ry,hx+.08,hz+.08,top,-99,1);return true}};
return{seat,settle}};
const{seat,settle}=mkGround();
const TAKEN=[];const free=(x,z,r)=>TAKEN.every(o=>hypot(o[0]-x,o[1]-z)>o[2]+r),take=(x,z,r)=>TAKEN.push([x,z,r]);
take(0,PZ,17);for(const t of TREES)take(t.x,t.z,76);

export {shadeOnly,shaded,mkGround,seat,settle,VARS,buildGeo,mkVar,place,finishVars,sortVars,HV,TV,putTree,putLamp,free,take};
