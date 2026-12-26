/* The sky harbour at work: ships cast off, climb away over the hills, and others come in and settle at the same berths.
   Each berth keeps its own time. Who boards and who gets off is up to people/voyage.js */
import * as T from 'three';
import {PI,sin,cos,min,max,atan2,ss,calm,V} from './palette.js';
import {S,mat,inkM} from './ink.js';
import {M4,box} from './kit.js';
import {WD} from './blocks.js';
import {buildGeo} from './instancing.js';

/* o: the ship. x, y, z, r: where it lies and which way its bow looks. gate: where its gangway starts on the pier, and which way that leads, 1 or -1 along z.
   out, back: the way out and the way in, seen from the berth. dock, go, gone: seconds at the pier, on each way, and out of sight */
export const BERTHS=[];const G0=new T.Object3D(),UP=V(0,1,0);
export const berth=(o,b)=>{const c=l=>new T.CatmullRomCurve3(l.map(p=>V(...p)),false,'centripetal');Object.assign(b,{o,i:BERTHS.length,s:o.G.scale.x,t:b.off,way:c(b.out),home:c(b.back),phase:'board',plank:0,cyc:b.dock+2*b.go+b.gone});BERTHS.push(b);return b};
/* unload: people get off. board: people get on. cast: the gangway goes up. leave, gone, come */
const phaseOf=(b,t)=>t<b.dock*.2?'unload':t<b.dock-6?'board':t<b.dock?'cast':t<b.dock+b.go?'leave':t<b.dock+b.go+b.gone?'gone':'come';
const p=V(),q=V(),e=.004;
export const moveHarbour=(dt,time)=>{for(const b of BERTHS){if(!calm)b.t=(b.t+dt)%b.cyc;const t=b.t,G=b.o.G;b.phase=phaseOf(b,t);let k=1,yaw=b.r,roll=0,vis=true;p.set(0,0,0);
  if(b.phase==='leave'||b.phase==='come'){const off=b.phase==='leave',f=off?(t-b.dock)/b.go:1-(t-b.dock-b.go-b.gone)/b.go,u=min(1-e,f**1.35),c=off?b.way:b.home;c.getPoint(u,p);c.getPoint(u+e,q).sub(p);if(!off)q.negate();const a=atan2(-q.z,q.x),turn=ss(.08,.42,u),d=atan2(sin(a-b.r),cos(a-b.r));yaw=b.r+d*turn;roll=.09*sin(turn*PI)*(d>0?1:-1);/* far out it melts into the haze */k=1-ss(.86,.995,u)}
  else if(b.phase==='gone')vis=false;
  const still=b.phase==='unload'||b.phase==='board'||b.phase==='cast'?.35:1;
  G.position.set(b.x+p.x,b.y+p.y+(calm?0:sin(time*.8+b.z)*.22*still),b.z+p.z);G.rotation.set(calm?0:sin(time*.6+b.z)*.02*still+roll,yaw,0);G.scale.setScalar(b.s*max(.001,k));G.visible=vis;
  const down=b.phase==='unload'||b.phase==='board'?1:0;b.plank+=(down-b.plank)*(1-Math.exp(-dt*2.2));
  /* with no ship there the gangway lies along the edge of the pier: it is lifted a little and swung round */
  const k1=1-ss(0,1,b.plank),f=b.gate[3];G0.position.set(b.gate[0],b.gate[1]+.02,b.gate[2]-f*k1*(b.wide/2+.12));G0.rotation.set(b.plank*-b.rise-.16*sin(k1*PI),(f>0?0:PI)+k1*PI/2*(b.i>1?1:-1),0,'YXZ');G0.scale.set(b.wide,1,b.len);G0.updateMatrix();PLANK.setMatrixAt(b.i,G0.matrix)}
 PLANK.count=EDGE.count=BERTHS.length;PLANK.instanceMatrix.needsUpdate=true;PLANK.boundingSphere=null};
/* the gangways: one metre long and wide, stretched to what a berth needs */
const[g,h]=buildGeo(()=>{for(let i=0;i<5;i++)box(i%2?'#c9824a':'#b87238',3,0,.03,.1+i*.2,1,.09,.19);for(const s of[-1,1])box(WD,3,s*.5,.09,.5,.06,.14,1)});
const PLANK=new T.InstancedMesh(g,mat,8),EDGE=new T.InstancedMesh(h,inkM,8);EDGE.instanceMatrix=PLANK.instanceMatrix;PLANK.castShadow=PLANK.receiveShadow=true;PLANK.frustumCulled=EDGE.frustumCulled=false;S.add(PLANK,EDGE);
export const showPlanks=d=>{PLANK.visible=EDGE.visible=d<150};
/* where a point of the deck is right now. x along the ship, z across, in the ship's own measure */
export const deck=(b,x,z,out)=>{const G=b.o.G,s=G.scale.x,c=cos(G.rotation.y),n=sin(G.rotation.y);out.x=G.position.x+(x*c+z*n)*s;out.z=G.position.z+(-x*n+z*c)*s;out.y=G.position.y+b.deck*s-z*G.rotation.x*s;return out};
