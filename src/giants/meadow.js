/* Grass, ferns and flowers underfoot. They stand in a ring about the traveller and are planted afresh as you walk, always the same ones
   in the same place. So the whole valley is green up close, and it costs the same everywhere */
import * as T from 'three';
import {P} from '../world/state.js';
import {PI,sin,cos,min,max,hypot,floor,ss} from '../world/palette.js';
import {S,mat,cam} from '../world/ink.js';
import {C} from '../world/kit.js';
import {buildGeo} from '../world/instancing.js';
import {floorAt} from '../world/collide.js';
import {H,out,paved,WATER,BRIDGE} from './land.js';
import {herbs} from './kit.js';

const CELL=1.9,N=46,R=CELL*(N/2-1),EDGE=11,PER=70;
const slot=Array.from({length:N*N},()=>({i:1e9,j:1e9,k:-1,x:0,z:0,m:new T.Matrix4,c:new T.Color}));
let beds=[],queue=[],ci=1e9,cj=1e9,px=1e9,py=0,pz=1e9,dirty=false;
const hash=(i,j,k)=>{const s=sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-floor(s)};
const patch=(x,z)=>sin(x*.071+2)*sin(z*.063)+.6*sin(x*.13-z*.11);
const TINT=['#ffffff','#dfe6bd','#c3d1a4'].map(c=>C(c)),q=new T.Quaternion,e=new T.Euler,v=new T.Vector3,w=new T.Vector3;
/* what grows in this square: 0 grass, 1 to 3 flowers, 4 fern, -1 nothing */
const sow=(s)=>{const{i,j}=s,r=n=>hash(i,j,n),x=(i+r(1))*CELL,z=(j+r(2))*CELL,p=paved(x,z);s.k=-1;s.x=x;s.z=z;
 if(p<.4&&(p<-6||r(3)>.10)||z>BRIDGE.z0-8&&z<BRIDGE.z1&&Math.abs(x)<BRIDGE.w)return;const o=out(x,z);if(o>-34&&o<40)return;
 const y=H(x,z);if(y<WATER(x,z)+.35||y<-40)return;const slope=hypot(H(x+1.5,z)-H(x-1.5,z),H(x,z+1.5)-H(x,z-1.5))/3;if(slope>1.2)return;
 const m=patch(x,z),f=sin(x*.023+1)*cos(z*.027),t=r(4);
 if(p<.4)s.k=0;else if(m>.42&&t<.55)s.k=1+(r(5)<.82?(sin(x*.02)+cos(z*.023)>.2?0:m>1?2:1):floor(r(6)*3));else if(t<.12+.5*ss(.1,.8,f)+.25*ss(.4,.9,slope))s.k=4;else if(t<.80)s.k=0;else return;
 /* not through a floor, a step or a fallen stone */
 const g=floorAt(x,z,y+2.4,.1,2.4);if(g>y+.12){s.k=-1;return}
 const a=s.k===4?.6+r(7)*.65:s.k?1+r(7)*.7:.65+r(7)*.75;e.set((r(8)-.5)*.2,r(9)*6.283,(r(10)-.5)*.2);s.m.compose(v.set(x,y-.03,z),q.setFromEuler(e),w.set(a,a*(.85+r(11)*.35),a));s.c.copy(TINT[floor(r(12)*3)])};
export const makeMeadow=()=>{beds=herbs().map(f=>{const m=new T.InstancedMesh(buildGeo(f)[0],mat,N*N);m.frustumCulled=false;m.receiveShadow=true;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*N*3).fill(1),3);m.instanceColor.setUsage(T.DynamicDrawUsage);S.add(m);return m})};
const mod=a=>(a%N+N)%N;
export const moveMeadow=()=>{if(!beds.length)return;const i=Math.round(P.x/CELL),j=Math.round(P.z/CELL);
 if(i!==ci||j!==cj){ci=i;cj=j;queue=[];for(let a=i-N/2;a<i+N/2;a++)for(let b=j-N/2;b<j+N/2;b++){const s=slot[mod(a)*N+mod(b)];if(s.i!==a||s.j!==b){s.k=-1;queue.push([a,b,hypot(a-i,b-j)])}}queue.sort((a,b)=>b[2]-a[2])}
 for(let n=0;n<PER&&queue.length;n++){const[a,b,d]=queue.pop(),s=slot[mod(a)*N+mod(b)];if(d*CELL>R+2){continue}s.i=a;s.j=b;sow(s);dirty=true}
 /* nothing may grow into the picture: what is right before the camera stays low */
 const u=cam.position;if(!dirty&&hypot(u.x-px,u.y-py,u.z-pz)<.35)return;dirty=false;px=u.x;py=u.y;pz=u.z;
 const n=beds.map(()=>0);for(const s of slot){if(s.k<0)continue;const g=ss(R,R-EDGE,hypot(s.x-P.x,s.z-P.z))*ss(1.3,5.2,hypot(s.x-px,s.m.elements[13]+.5-py,s.z-pz));if(g<.03)continue;const b=beds[s.k],k=n[s.k]++,a=b.instanceMatrix.array,c=b.instanceColor.array,m=s.m.elements,o=k*16;for(let t=0;t<12;t++)a[o+t]=m[t]*g;a[o+3]=a[o+7]=a[o+11]=0;a[o+12]=m[12];a[o+13]=m[13];a[o+14]=m[14];a[o+15]=1;c[k*3]=s.c.r;c[k*3+1]=s.c.g;c[k*3+2]=s.c.b}
 beds.forEach((b,k)=>{b.count=n[k];b.visible=n[k]>0;for(const a of[b.instanceMatrix,b.instanceColor]){a.clearUpdateRanges();a.addUpdateRange(0,n[k]*a.itemSize);a.needsUpdate=true}})};
