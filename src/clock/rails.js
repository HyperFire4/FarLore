/* The line that goes round the city on high arches, with its trains, and the small ring line on the edge of the chasm. He can walk about in the carriages and on their roofs */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {S,mat,inkM,cam} from '../world/ink.js';
import {buildGeo,VARS} from '../world/instancing.js';
import {imesh} from '../world/kit.js';
import {K,LO,low,fine,slab,rings,plate,turn,bar,lattice,rail,gear,lantern,ST1,ST2,ST3,BR,IRON,IRON2,IRON3,BRASS,BRASS2,OXB,NAVY,GREEN,WOOD2,V,M4,put,box,cyl,at,PI,sin,cos,abs,min,max,hypot,atan2,mix,TAU} from './kit.js';
import {both,design,set,lampAt,STEAM,claim} from './town.js';
import {actor} from './moving.js';
import {engine,carriage,axle,rods,DRIVE,RW,FLOOR,BACK,CAR} from './train.js';
import {P_,LINE_X,HALL} from './land.js';
const RY=HALL.y-FLOOR,TX=-458.6;/* height of the rails at the platforms; the track at the titan */
const PTS=[[LINE_X,RY,40],[LINE_X,RY,0],[LINE_X,RY,-40],[LINE_X-4,RY,-85],[372,14,-190],[300,18,-290],[180,20,-385],[20,20,-425],[-150,20,-410],[-300,17,-330],[-405,13,-210],[TX+4,RY,-95],[TX,RY,-50],[TX,RY,-20],[TX,RY,10],[TX+4,RY,55],[-415,8,140],[-320,4,215],[-190,0,258],[-70,-3,272],[40,-3,273],[160,0,262],[280,4,222],[365,8,150],[LINE_X-4,RY,85]];
const cv=new T.CatmullRomCurve3(PTS.map(p=>V(...p)),true,'centripetal');cv.arcLengthDivisions=1200;
export const LEN=cv.getLength();const N=1400,TAB=[];for(let i=0;i<N;i++)TAB.push(cv.getPointAt(i/N));
const near=(x,z)=>{let b=0,d=1e9;TAB.forEach((p,i)=>{const q=hypot(p.x-x,p.z-z);if(q<d){d=q;b=i}});return b/N*LEN};
export const STOPS=[{s:near(LINE_X,-20),name:'Grand Steam Station',x:LINE_X-4,z:-20,y:HALL.y},{s:near(TX,-20),name:'Titan Halt',x:-452,z:-20,y:12}];
const where=(s,o)=>{s=((s%LEN)+LEN)%LEN;const k=s/LEN*N,i=Math.floor(k),f=k-i;return o.copy(TAB[i%N]).lerp(TAB[(i+1)%N],f)};
/* ---- the viaduct ---- */
const SPAN=LEN/Math.round(LEN/21);
const span=()=>{const L=SPAN;/* girders, arch, sleepers, rails */for(const s of[-1,1]){box(IRON2,K.iron,s*2.15,-.55,L/2,.26,1.0,L+.1);fine(()=>{box(BRASS2,K.brass,s*2.15,-.03,L/2,.4,.08,L);box(IRON,K.iron,s*2.15,-1.05,L/2,.5,.1,L)});const P=[],n=LO.on?5:12;for(let i=0;i<=n;i++){const t=i/n;P.push(V(s*2.0,-1.5-4.6*(1-4*t*(1-t)),t*L))}for(let i=0;i<n;i++){bar(P[i],P[i+1],.34,IRON2,K.iron,.5);if(!LO.on&&i)bar(P[i],V(s*2.0,-1,P[i].z),.16,IRON)}box('#6f6a66',K.iron,s*.86,.0-.06,L/2,.10,.12,L+.05)}
 box('#6c5a48',K.plank,0,-.33,L/2,4.2,.22,L+.1);fine(()=>{for(let i=0;i<20;i++)box(WOOD2,0,0,-.2,(i+.5)/20*L,2.5,.14,.28)})};
const pier=()=>{rings([[3.6,3.0,-140],[2.3,1.7,-8],[2.3,1.7,-7.2]],BR[1],K.brick,0,0,true);rings([[2.7,2.0,-7.3],[2.9,2.2,-6.6],[2.9,2.2,-6],[2.5,1.2,-5.9],[2.5,1.0,-1.1]],ST2,K.stone);fine(()=>{for(const y of[-22,-40])rings([[2.6+(-y-8)*.0098,2.0+(-y-8)*.0098,y-.4],[2.9+(-y-8)*.0098,2.3+(-y-8)*.0098,y],[2.6+(-y-8)*.0098,2.0+(-y-8)*.0098,y+.6]],ST2,K.stone,0,0,false)})};
const orient=(a,b)=>{const z=b.clone().sub(a).normalize(),x=V(0,1,0).cross(z).normalize(),y=z.clone().cross(x);return new T.Matrix4().makeBasis(x,y,z).setPosition(a)};
export const viaduct=()=>{const n=Math.round(LEN/SPAN),A=design(span,70,1500),B=design(pier,90,1500);const a=V(),b=V();for(let i=0;i<n;i++){where(i*SPAN,a);where((i+1)*SPAN,b);const m=orient(a,b),k=a.distanceTo(b)/SPAN;m.multiply(new T.Matrix4().makeScale(1,1,k*1.002));A.list.push({x:(a.x+b.x)/2,y:a.y,z:(a.z+b.z)/2,s:1,m});B.list.push({x:a.x,y:a.y,z:a.z,s:1,m:M4(a.x,a.y,a.z,[1,1,1],[0,atan2(b.x-a.x,b.z-a.z),0])})}
 /* the halt at the titan: a platform that reaches from the rim to the track, with a roof on iron posts */both(()=>at(0,12,-20,0,()=>{const x0=-448,x1=TX+1.72,w=34;slab('#8d7860',K.stone,(x0+x1)/2,-.5,0,x0-x1,1.0,w*2);slab(ST3,K.plain,x1+.3,.02,0,.6,.06,w*2);for(let i=0;i<=6;i++){const z=-w+1+i*(w*2-2)/6;lattice(V(x0+1,-1,z),V(x1+.2,-1,z),-2.2,{n:3});bar(V(x0+1,-6,z),V(x1+.3,-1.2,z),.34,IRON2)}
  for(let i=0;i<5;i++){const z=-24+i*12,x=-452.6;turn([[.3,0],[.3,.5],[.14,.8],[.12,4.2],[.3,4.5]],LO.on?6:10,IRON2,K.iron,M4(x,0,z));for(const s of[-1,1])bar(V(x,3.3,z),V(x+s*2.6,4.6,z),.13,IRON2)}plate([[-4.6,.2],[0,1.1],[4.6,.2],[4.6,0],[0,.9],[-4.6,0]],56,'#3f7a68',K.copper,M4(-452.9,4.5,0));for(const s of[-1,1]){box(BRASS2,K.brass,-452.9+s*4.6,4.55,0,.12,.34,56)}}),150);for(const z of[-44,-20,4])lampAt(-450.2,12,z);
 /* fences of the open end of the station platform */};
/* ---- trains ---- */
export const TRAINS=[];let AX,RO;const axm=new T.Matrix4,ax2=new T.Matrix4;
const wheels=n=>{const mk=(f,k)=>{const[g,h]=buildGeo(f),a=imesh(g,mat,k),b=imesh(h,inkM,k);b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;return[a,b]};AX=mk(()=>axle(RW,0,{y:0}),n*3);RO=mk(rods,n)};
export const ring={r:101,x:P_.ring.x,z:P_.ring.z,y:12.09};
export const trains=()=>{TRAINS.length=0;const E=()=>actor(()=>engine({wheels:false}),{swap:130,low:1,cell:.3,far:1600}),Cc=c=>actor(()=>carriage(c),{swap:110,low:1,far:1400});for(let i=0;i<3;i++)TRAINS.push({s:i/3*LEN+20,v:12,wait:0,at:null,cars:[E(),...[OXB,NAVY,i%2?GREEN:OXB].map(Cc)],roll:0});
 /* the ring line: a short train that never stops */TRAINS.push({ring:true,s:0,v:5.2,wait:0,cars:[E(),Cc(GREEN),Cc(OXB)],roll:0});wheels(TRAINS.length)};
const a=V(),b=V(),pos=(t,s,o)=>{if(!t.ring)return where(s,o);const q=s/ring.r;return o.set(ring.x+sin(q)*ring.r,ring.y,ring.z+cos(q)*ring.r)};
const sit=(t,g,back,h)=>{/* each car stands on two points of the track */pos(t,t.s-back+h,a);pos(t,t.s-back-h,b);const d=a.clone().sub(b),L=d.length();g.position.copy(a).add(b).multiplyScalar(.5);g.rotation.set(-Math.asin(d.y/L),atan2(d.x,d.z),0,'YXZ')};
const WAIT=13,SPEED=17,MID=24;/* the middle of the train stops at the middle of the platform */
export const moveTrains=(dt,k=1)=>{TRAINS.forEach((t,i)=>{let d=0;if(t.ring)d=t.v*dt*k;else if(t.wait>0){t.wait-=dt;t.v=0}else{let best=1e9,to=null;for(const s of STOPS){const g=((s.s+MID-t.s)%LEN+LEN)%LEN;if(t.at===s&&(g<3||g>LEN-60))continue;if(g<best){best=g;to=s}}let gap=1e9;for(const q of TRAINS)if(q!==t&&!q.ring)gap=min(gap,((q.s-t.s)%LEN+LEN)%LEN);
  if(best<.05){t.at=to;t.wait=WAIT;t.v=0}else{t.to=to;t.v=min(SPEED,Math.sqrt(best*2*2.6)+.12,max(0,(gap-75)*.35),t.v+2.2*dt);d=min(best,t.v*dt)}}
 t.s=(t.s+d)%(t.ring?TAU*ring.r:LEN);t.roll+=d/RW;sit(t,t.cars[0].G,1,4.5);t.cars.slice(1).forEach((c,j)=>sit(t,c.G,1+BACK[j],3.6));
 const G=t.cars[0].G;G.updateMatrixWorld();DRIVE.forEach((z,j)=>{axm.makeRotationX(t.roll);axm.setPosition(0,RW,z);AX[0].setMatrixAt(i*3+j,ax2.multiplyMatrices(G.matrixWorld,axm))});axm.makeTranslation(0,RW+.5*-cos(t.roll),-.5*sin(t.roll));RO[0].setMatrixAt(i,ax2.multiplyMatrices(G.matrixWorld,axm))});AX[0].instanceMatrix.needsUpdate=RO[0].instanceMatrix.needsUpdate=true};
/* ---- getting on and off with the button ---- */
export const trainOf=()=>TRAINS.find(t=>t.cars.some(c=>c.on));
const inside=(t,j,z)=>{const c=t.cars[j].G;c.updateMatrixWorld();const v=V(0,FLOOR+.05,z).applyMatrix4(c.matrixWorld);P.x=v.x;P.y=v.y;P.z=v.z;P.vy=0;P.v=0;P.gr=true;P.gl=false;const q=c.rotation.y+PI;ST.yaw=q-PI;P.a=ST.yaw+PI};
export const trainOffer=()=>{const t=trainOf();if(t){if(t.ring)return null;return t.wait>1.5&&t.at?{text:'Get off at '+t.at.name,go:()=>{const s=t.at;P.x=s.x;P.z=s.z;P.y=s.y+.1;P.vy=0;P.v=0}}:null}
 for(const q of TRAINS){if(q.ring||!(q.wait>1.5))continue;const s=q.at;if(abs(P.y-s.y)<2.5&&abs(P.x-s.x)<9&&abs(P.z-s.z)<34)return{text:'Board the train',go:()=>{q.wait=max(q.wait,3);inside(q,3,-CAR/2+.75)}}}return null};
export const trainName=()=>{const t=trainOf();return t?t.ring?'The ring line':t.wait>0&&t.at?t.at.name:'Next stop: '+(t.to?.name??''):null};
