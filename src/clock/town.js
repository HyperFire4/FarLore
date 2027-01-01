/* Where houses, lamps and street things stand on the wheels, and the small helpers that put designs down with their lights */
import {K,LO,low,fine,lights,slab,lantern,limb,turn,barrel,crate,sack,cog,gear,bar,pipe,hose,glowAt,sash,pane,plate,rings,
 IRON,IRON2,BRASS,BRASS2,BRASS3,LIT,LIT2,ST0,ST1,ST2,ST3,WOOD,WOOD2,WOOD3,GREEN,TEAL,OXB,NAVY,PIPE,SAND,
 V,T,C,M4,put,box,cyl,lathe,at,soft,flat,PI,sin,cos,abs,min,max,hypot,atan2,mix,rnd,rr,pick,TAU} from './kit.js';
import {mkVar,place} from '../world/instancing.js';
import {chunk,chunks} from '../world/blocks.js';
import {lamps} from '../world/solids.js';
import {DESIGNS,make as build} from './homes.js';
import {PLATES,P_,ROADS,BRIDGES,road,inHall,TOWER,PORTAL} from './land.js';

/* what shines: x, y, z, reach, colour, strength. And where smoke rises: x, y, z, size */
export const LIGHTS=[],SMOKES=[],STEAM=[],BOX=[],USED=[];
export const shine=(x,y,z,r=11,c=LIT,s=1,near=true)=>{LIGHTS.push([x,y,z,r,c,s]);if(near)lamps.push(Object.assign(V(x,y,z),{c}))};
export const design=(f,nd,fd,o={})=>{lights.length=0;const v=mkVar(f,o.lo===null?null:low(o.lo??f),nd,fd),n=lights.length/(o.lo===null?1:2);v.shine=o.lo&&o.lo!==f?lights.slice():lights.slice(0,Math.round(n));lights.length=0;if(o.air)v.air=true;return v};
export const set=(v,x,y,z,ry=0,s=1)=>{place(v,x,y,z,ry,s);const c=cos(ry),q=sin(ry);for(const[a,b,d,r,k,e]of v.shine??[])shine(x+(a*c+d*q)*s,y+b*s,z+(d*c-a*q)*s,r*s,k,e,r>9)};
/* something large that stands once: finely, and simply beyond swap metres */
export const both=(f,swap=170)=>{lights.length=0;chunk(f,2600);const L=lights.slice();for(const l of L)shine(l[0],l[1],l[2],l[3],l[4],l[5],l[3]>9);const n=chunks.length,c=chunks.at(-1);chunk(low(f),9001);lights.length=0;if(chunks.length>n)Object.assign(c,{lo:chunks.pop(),swap});else c.far=swap;return c};
/* ---- keeping the ground free ---- */
const corners=b=>{const c=cos(b.ry),s=sin(b.ry);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.x+u*b.hx*c+v*b.hz*s,b.z-u*b.hx*s+v*b.hz*c])};
const hits=(a,b)=>{if(hypot(a.x-b.x,a.z-b.z)>hypot(a.hx,a.hz)+hypot(b.hx,b.hz))return false;const A=corners(a),B=corners(b);for(const r of[a.ry,b.ry])for(const[u,v]of[[cos(r),-sin(r)],[sin(r),cos(r)]]){const p=A.map(q=>q[0]*u+q[1]*v),q=B.map(q=>q[0]*u+q[1]*v);if(max(...p)<min(...q)||max(...q)<min(...p))return false}return true};
export const taken=(x,z,ry,hx,hz)=>{const b={x,z,ry,hx,hz};return BOX.some(o=>hits(b,o))},claim=(x,z,ry,hx,hz)=>BOX.push({x,z,ry,hx,hz}),clearAt=(x,z,r)=>!taken(x,z,0,r,r);

let HV=[],LAMP,BENCH,TUB,HYDR,MAN,CLUT=[];export const LAMPS=[];
export const designs=()=>{LIGHTS.length=SMOKES.length=STEAM.length=BOX.length=USED.length=LAMPS.length=0;HV=DESIGNS.map(o=>{const v=design(()=>build(o),62,1900);v.cell=.17;v.o=o;return v});
 LAMP=design(lampPost,60,420);BENCH=design(bench,50,160,{lo:null});TUB=design(tub,60,300);HYDR=design(hydrant,45,120,{lo:null});MAN=design(grate,50,160,{lo:null});
 CLUT=[()=>{barrel(0,0,0,1);barrel(.9,0,.2,.9,WOOD3);barrel(.45,0,.95,.85)},()=>{crate(0,0,0,1,.1);crate(.95,0,.1,.85,.5);crate(.2,.84,.05,.75,.8)},()=>{sack(0,0,0,1);sack(.7,0,.15,.9);sack(.3,0,.62,1);crate(1.5,0,0,.9,.2)},()=>{gearStack()}].map(f=>design(f,46,150,{lo:null}))};
const gearStack=()=>{for(const[r,y,c]of[[.8,.12,BRASS2],[.62,.34,IRON2],[.7,.56,BRASS]])gear(r,14,.2,c,{m:M4(0,y,0,[1,1,1],[PI/2,0,0]),sp:5});gear(.7,14,.14,BRASS2,{m:M4(.55,.62,.75,[1,1,1],[-.35,.6,0]),sp:5})};
/* once their plainer forms are made: how near a house is drawn with every brick */
export const tighten=()=>{for(const v of HV){v.nd=39;v.md=84}LAMP.nd=min(LAMP.nd,40);TUB.nd=36};
export const houseV=i=>HV[i];
/* set house i with the middle of its ground floor at x, z; ry: where its door looks */
export const house=(i,x,y,z,ry)=>{const v=HV[i],o=v.o;set(v,x,y-.02,z,ry);claim(x,z,ry,o.w/2,o.l/2);USED.push([i,x,z,ry,y]);const c=cos(ry),s=sin(ry);for(const[a,b,d]of o.smoke??[])if(rnd()<.5)SMOKES.push([x+a*c+d*s,y+b,z-a*s+d*c,1]);return true};
const next=(set_,x,z,maxw)=>{const L=[];DESIGNS.forEach((d,i)=>{if(d.w>maxw||!d.set.includes(set_))return;let q=150,n=0;for(const u of USED)if(u[0]===i){n++;q=min(q,hypot(u[1]-x,u[2]-z))}L.push([i,q-n*1.4+rnd()*36])});L.sort((a,b)=>b[1]-a[1]);return L[0]?.[0]};
/* may a house stand here: on the wheel, off the roads */
const fits=(p,x,z,ry,hx,hz)=>{if(taken(x,z,ry,hx-.03,hz+.1))return false;for(const[a,b]of[...corners({x,z,ry,hx,hz}),[x,z],[x+sin(ry)*hz,z+cos(ry)*hz],[x+cos(ry)*hx,z-sin(ry)*hx],[x-cos(ry)*hx,z+sin(ry)*hx]]){const u=a-p.x,v=b-p.z,r=hypot(u,v);if(r>p.r-3.4||r<(p.hole??0)+6||road(p.id,u,v)<.9)return false}return true};
/* rows along the roads of a wheel, the fronts close to the street */
const along=(p,k,x0,z0,dx,dz,L,w,a0)=>{for(const s of[-1,1]){const nx=-dz*s,nz=dx*s;let t=0;while(t<L-2){let ok=false;for(let q=0;q<5&&!ok;q++){const i=next(k,x0+dx*t,z0+dz*t,q>2?7.4:99);if(i===undefined)break;const o=DESIGNS[i],d=w+1.3+o.l/2,x=x0+dx*(t+o.w/2)+nx*d,z=z0+dz*(t+o.w/2)+nz*d,ry=atan2(-nx,-nz);if(fits(p,x,z,ry,o.w/2,o.l/2)){house(i,x,p.y,z,ry);ok=true;t+=o.w+(rnd()<.2?rr(1.6,2.6):.12)}}if(!ok)t+=1.2}}};
const around=(p,k,R,w,out=true)=>{for(const s of out?[1,-1]:[-1]){let a=rnd()*.3,g=0;while(g<TAU){let ok=false;for(let q=0;q<5&&!ok;q++){const x0=p.x+sin(a)*R,z0=p.z+cos(a)*R,i=next(k,x0,z0,q>2?7.4:99);if(i===undefined)break;const o=DESIGNS[i],d=R+s*(w+1.3+o.l/2),in_=s>0?R+w+1.3:R-w-1.3,da=(o.w+.15)/max(6,s>0?in_:in_-o.l*.5),b=a+da/2,x=p.x+sin(b)*d,z=p.z+cos(b)*d,ry=s>0?b+PI:b;if(fits(p,x,z,ry,o.w/2,o.l/2)){house(i,x,p.y,z,ry);ok=true;a+=da;g+=da}}if(!ok){a+=1/R;g+=1/R}}}};
export const reserve=()=>{claim(TOWER.x,TOWER.z,0,41,41);claim(HALL_X+30,-20,0,42,HALL_W+6);claim(0,178,0,17,17);claim(112,-196,0,8,8)};const HALL_X=226,HALL_W=31;
const SETS={south:'a',clock:'c',station:'b',ring:'b',boiler:'d',foundry:'d'};
export const rows=()=>{for(const p of PLATES){const k=SETS[p.id];if(!k)continue;const R=ROADS[p.id];for(const o of R.rays){const s=sin(o.a),c=cos(o.a),L=o.r1-o.r0;along(p,k,p.x+(o.off??0)+s*o.r0,p.z+c*o.r0,s,c,L,o.w)}for(const[q,w]of R.rings)around(p,k,q,w)}
 /* second rows: whatever still has room, looking at its nearest road */
 for(const p of PLATES){const k=SETS[p.id];if(!k)continue;for(let i=0;i<p.r*9;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*(p.r-6),u=sin(a)*r,v=cos(a)*r,d=road(p.id,u,v);if(r<(p.hole??0)+8||d<5||d>34)continue;const e=1.2,gx=road(p.id,u+e,v)-road(p.id,u-e,v),gz=road(p.id,u,v+e)-road(p.id,u,v-e);const ry=Math.round(atan2(-gx,-gz)/(PI/8))*PI/8,j=next(k,p.x+u,p.z+v,i%3?8:99);if(j===undefined)continue;const o=DESIGNS[j];if(fits(p,p.x+u,p.z+v,ry,o.w/2+.4,o.l/2+.4))house(j,p.x+u,p.y,p.z+v,ry)}}};

/* ---- things in the street ---- */
const lampPost=()=>{if(LO.on){cyl(IRON,K.iron,0,1.9,0,.07,.13,3.8,4);lantern(0,3.9,0,1.25);glowAt(0,3.6,0,13);return}turn([[.34,0],[.34,.14],[.24,.20],[.26,.5],[.17,.62],[.12,.95],[.15,1.02],[.085,1.14],[.065,3.1],[.11,3.16],[.06,3.3],[.05,3.72],[0,3.74]],10,IRON,K.iron);for(const h of[.56,1.05,3.18])put(new T.TorusGeometry(h<1?.24-h*.1:.12,.03,5,12).rotateX(PI/2),BRASS,K.brass,M4(0,h,0));for(const s of[-1,1]){hose(IRON,K.iron,[V(0,3.15,0),V(s*.28,3.05,0),V(s*.42,3.25,0),V(s*.30,3.42,0),V(s*.2,3.33,0)],.022,10,5);box(IRON,K.iron,s*.22,2.94,0,.44,.045,.045)}gear(.2,10,.05,BRASS,{m:M4(0,3.44,.0,[1,1,1],[0,0,0]),sp:4});lantern(0,3.72,0,1.25);glowAt(0,3.6,0,13)};
const bench=()=>{for(const s of[-1,1]){limb(IRON,K.iron,[V(s*.8,0,.26),V(s*.8,.30,.20),V(s*.8,.44,.22)],[.04,.035,.035],5,5,0);limb(IRON,K.iron,[V(s*.8,0,-.28),V(s*.8,.44,-.20),V(s*.8,.94,-.34)],[.04,.035,.03],6,5,0);box(IRON,K.iron,s*.8,.42,0,.05,.05,.46)}for(const z of[-.16,-.02,.12,.24])box(WOOD3,0,0,.46,z,1.9,.045,.11);for(const y of[.62,.78,.92])box(WOOD3,0,0,y,-.22-(y-.5)*.24,1.9,.11,.04)};
const tub=()=>{turn([[0,0],[.52,0],[.56,.12],[.46,.2],[.62,.62],[.70,.66],[.70,.76],[.56,.76],[.52,.66],[0,.66]],LO.on?6:12,BRASS2,K.brass);soft(()=>{const g=(y,r)=>put(new T.IcosahedronGeometry(r,1),y>1.3?'#4a7a3c':'#3a6a38',0,M4(0,y,0,[1,.92,1]));g(1.06,.56);g(1.72,.40);fine(()=>{for(let i=0;i<9;i++){const a=i*2.4;put(new T.IcosahedronGeometry(.07,0),i%2?'#e0a040':'#d86a4a',0,M4(sin(a)*.5,.92+.13*(i%4),cos(a)*.5))}})});cyl(WOOD2,0,0,.95,0,.05,.06,.7,5)};
const hydrant=()=>{turn([[.2,0],[.2,.07],[.13,.1],[.13,.55],[.18,.58],[.18,.64],[.13,.72],[.04,.8],[.04,.88],[0,.88]],9,OXB,K.iron);for(const s of[-1,1])put(new T.CylinderGeometry(.06,.07,.14,8).rotateZ(PI/2),BRASS,K.brass,M4(s*.17,.45,0))};
const grate=()=>{gear(.82,20,.05,IRON2,{sp:8,m:M4(0,.02,0,[1,1,1],[-PI/2,0,0]),k:K.iron,c2:BRASS2,c3:BRASS2});put(new T.CircleGeometry(.78,20).rotateX(-PI/2),'#1a1512',0,M4(0,.008,0))};
export const lampAt=(x,y,z,ry=0)=>{set(LAMP,x,y,z,ry);claim(x,z,0,.5,.5);LAMPS.push([x,y,z])};
export const putBench=(x,y,z,ry)=>set(BENCH,x,y,z,ry),putTub=(x,y,z,s=1)=>{set(TUB,x,y,z,0,s);claim(x,z,0,.7,.7)},putGrate=(x,y,z)=>set(MAN,x,y+.006,z,rnd()),clutter=(i,x,y,z,ry)=>{set(CLUT[i%CLUT.length],x,y,z,ry);claim(x,z,ry,.9,.9)};
/* lamps and small things beside every road: at the kerb, turn about left and right */
export const streets=()=>{for(const p of PLATES){if(p.turn)continue;const R=ROADS[p.id],f=(x,z,ry,n)=>{const u=x-p.x,v=z-p.z;if(road(p.id,u,v)<-.95||hypot(u,v)>p.r-2||taken(x,z,0,.5,.5))return;lampAt(x,p.y,z,ry)},g=(x,z,ry)=>{const u=x-p.x,v=z-p.z,q=rnd();if(road(p.id,u,v)<-.9||hypot(u,v)>p.r-2||taken(x,z,0,.6,.6))return;if(q<.25)putBench(x,p.y,z,ry);else if(q<.5)putTub(x,p.y,z);else if(q<.62)set(HYDR,x,p.y,z,ry);else if(q<.85)clutter(Math.floor(rnd()*4),x,p.y,z,ry)};
 for(const o of R.rays){const s=sin(o.a),c=cos(o.a);for(let t=o.r0+5,i=0;t<o.r1-3;t+=13,i++)for(const e of[-1,1]){const x=q=>p.x+(o.off??0)+s*(t+q)+c*e*(o.w-.3),z=q=>p.z+c*(t+q)-s*e*(o.w-.3);if((i+(e>0))%2||o.w>6)f(x(0),z(0),o.a,i);g(x(6),z(6),atan2(-c*e,s*e))}for(let t=o.r0+9;t<o.r1-4;t+=26)putGrate(p.x+(o.off??0)+s*t,p.y,p.z+c*t)}
 for(const[q,w]of R.rings){const n=Math.round(q*TAU/15);for(let i=0;i<n;i++){const a=i/n*TAU,e=i%2?1:-1,r=q+e*(w-.3);f(p.x+sin(a)*r,p.z+cos(a)*r,a,i);const b=a+.5/n*TAU,r2=q-e*(w-.3);g(p.x+sin(b)*r2,p.z+cos(b)*r2,e>0?b:b+PI)}}}};
