/* A few building designs, placed many times */
import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST} from './state.js';
import {PI,sin,cos,max,hypot,rnd,rr,pick,V} from './palette.js';
import {PZ,TREES,H} from './land.js';
import {cam,mat,inkM} from './ink.js';
import {M4,put,box,flat,clump,imesh,fwd,greens} from './kit.js';
import {lamps,block} from './solids.js';
import {tree,RO,RC,LD,house,tower,pavilion,lantern} from './blocks.js';

/* =============== INSTANCED BUILDINGS: a few designs, placed many times =============== */
const buildGeo=f=>{const o=ST.bin,b=ST.base;ST.bin=[];ST.base=new T.Matrix4();ST.NC=true;f();ST.NC=false;const g=mergeGeometries(ST.bin);ST.bin=o;ST.base=b;let h=new T.BufferGeometry();h.setAttribute('position',g.attributes.position.clone());h=mergeVertices(h,1e-3);h.computeVertexNormals();return[g,h]};
const VARS=[];const mkVar=(f,low,nd,fd)=>{const[g,h]=buildGeo(f),v={g,h,nd,fd,list:[]};if(low)[v.lg,v.lh]=buildGeo(low);VARS.push(v);return v};
const place=(v,x,y,z,ry,s)=>v.list.push({x,y:y+4*s,z,s,m:M4(x,y,z,[s,s,s],[0,ry,0])});
const finishVars=()=>{for(const v of VARS){const n=max(1,v.list.length);v.near=imesh(v.g,mat,n);v.nearI=imesh(v.h,inkM,n);v.near.castShadow=v.near.receiveShadow=true;v.nearI.instanceMatrix=v.near.instanceMatrix;if(v.lg){v.far=imesh(v.lg,mat,n);v.farI=imesh(v.lh,inkM,n);v.farI.instanceMatrix=v.far.instanceMatrix}}};
const sortVars=()=>{const c=cam.position;for(const v of VARS){let n=0,f=0;const a=v.near.instanceMatrix.array,b=v.far?.instanceMatrix.array;for(const o of v.list){const dx=o.x-c.x,dy=o.y-c.y,dz=o.z-c.z,d=hypot(dx,dy,dz);if(d>45&&dx*fwd.x+dy*fwd.y+dz*fwd.z<d*.42-22)continue;if(d<v.nd){a.set(o.m.elements,n*16);n++}else if(b&&d<v.fd){b.set(o.m.elements,f*16);f++}}v.near.count=v.nearI.count=n;v.near.instanceMatrix.needsUpdate=true;if(b){v.far.count=v.farI.count=f;v.far.instanceMatrix.needsUpdate=true}}};
/* simple stand-ins for far away */
const lowHouse=L=>()=>{let Y=.6;box('#a99f92',0,0,-1.6,0,L.w+1,4.4,L.d+1);for(let i=0;i<L.f;i++){const k=1-i*.13,W=L.w*k,D=L.d*k;box(L.wa,0,0,Y+1.55,0,W,3.1,D);for(const q of[-.26,.26])for(const[x,z,r]of[[q*W,D/2+.06,0],[q*W,-D/2-.06,PI],[W/2+.06,q*D,PI/2],[-W/2-.06,q*D,-PI/2]])put(new T.PlaneGeometry(1,1.5),'#ffc94a',5,M4(x,Y+1.75,z,[1,1,1],[0,r,0]));Y+=3.1;if(i<L.f-1){put(flat(new T.CylinderGeometry(W*.6,W*1.02,1.1,4,1,true,PI/4)),L.ro,0,M4(0,Y+.1,0,[1,1,D/W]));Y+=.35}}put(flat(new T.CylinderGeometry(W2(L)*.36,W2(L)*1.06,1.7,4,1,true,PI/4)),L.ro,0,M4(0,Y+.7,0,[1,1,L.d/L.w]));put(flat(new T.ConeGeometry(W2(L)*.36,3.6,4,1,true,PI/4)),L.ro,0,M4(0,Y+3.3,0,[1,1,L.d/L.w]))},W2=L=>L.w*(1-(L.f-1)*.13);
const HV=[],TV=[],PVs=[];
for(let i=0;i<14;i++){const f=[1,2,2,3,2,3,1,2,3,2,2,3,2,3][i];const v=mkVar(()=>house(0,0,0,0,1,{f,free:1,c:i%5===4?pick(RC):undefined}),null,88,900);v.L={...LD};[v.lg,v.lh]=buildGeo(lowHouse(v.L));HV.push(v)}
for(let i=0;i<4;i++){const h=[14,17,20,24][i],c=[RO[0],RC[0],RC[1],RC[2]][i];TV.push(mkVar(()=>tower(0,0,0,1,c,h),()=>{put(new T.CylinderGeometry(2.4,3,h+4,8),'#cdb48a',0,M4(0,h/2-2,0));put(flat(new T.CylinderGeometry(3.3,3.3,1,8)),'#8a6b45',0,M4(0,h+.2,0));put(flat(new T.ConeGeometry(4,8,8)),c,0,M4(0,h+6.6,0))},110,1000))}
for(const c of RC)PVs.push(mkVar(()=>pavilion(0,0,0,1.1,c,{walls:'#f7d08c'}),()=>{put(new T.CylinderGeometry(3.7,4,7,8),'#f7d08c',0,M4(0,3.5,0));put(new T.SphereGeometry(3.4,10,5,0,6.3,0,PI/2),c,0,M4(0,7.6,0,[1,1.15,1]))},95,800));
const TRK=[0,1,2].map(()=>mkVar(()=>tree(0,0,0,1),()=>put(new T.CylinderGeometry(.35,.7,7,5),'#7a4a2c',0,M4(0,3,0)),60,260));
const LMP=mkVar(()=>lantern(0,0,0,3.6),null,80,80);
const putTree=(x,z,s,cs=greens)=>{const y=H(x,z);place(pick(TRK),x,y,z,rnd()*6,s);for(let i=0;i<4;i++){const a=i*1.6+rnd()*.5;clump(x+cos(a)*2.9*s,y+(6.9+rnd())*s,z+sin(a)*2.9*s,rr(2.2,2.9)*s,pick(cs))}clump(x,y+8.4*s,z,3.1*s,pick(cs));clump(x+.6*s,y+9.7*s,z-.4*s,2*s,pick(cs));block(x,z,.7*s)};
const putLamp=(x,z)=>{const y=H(x,z);place(LMP,x,y,z,0,1);lamps.push(V(x+.7,y+3.4,z));block(x,z,.2)};
const TAKEN=[];const free=(x,z,r)=>TAKEN.every(o=>hypot(o[0]-x,o[1]-z)>o[2]+r),take=(x,z,r)=>TAKEN.push([x,z,r]);
take(0,PZ,17);for(const t of TREES)take(t.x,t.z,76);

export {buildGeo,mkVar,place,finishVars,sortVars,HV,TV,putTree,putLamp,free,take};
