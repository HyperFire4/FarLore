/* The streets: houses along the canals, towers behind them, lamps, bridges, trees of coral. Every dome gets its own mixture and one great sight */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,rr,rnd,pick,V} from '../world/palette.js';
import {at} from '../world/kit.js';
import {place} from '../world/instancing.js';
import {DOMES,D,HI} from './land.js';
import {nearRail,LINES,room} from './rails.js';
import * as Q from './parts.js';
import {TAU} from './kit.js';

/* what is taken in a dome: [x, z, radius] from its middle */
const spots=()=>{const L=[];return{L,free:(u,v,r)=>L.every(o=>hypot(o[0]-u,o[1]-v)>o[2]+r),take:(u,v,r)=>L.push([u,v,r])}};
const grad=(d,u,v)=>{const e=.6,x=d.canal(u+e,v)-d.canal(u-e,v),y=d.canal(u,v+e)-d.canal(u,v-e),l=hypot(x,y)||1;return[x/l,y/l]};
/* streets that lead from the ways out to the middle stay open */
const lane=(d,u,v,w)=>{const q=hypot(u,v);for(let i=0;i<4;i++){const a=i*PI/2;if(abs(u*cos(a)-v*sin(a))<w&&(u*sin(a)+v*cos(a))>0)return true}return false};
/* fills a dome. rows: [design list, metres from the canal, radius taken, height, how much stays free, faces the canal] */
const fill=(d,s,rows,keep,laneW)=>{const R=d.r;for(const[L,c,r,h,e,face,step=3]of rows){const P=[];for(let u=-R;u<R;u+=step)for(let v=-R;v<R;v+=step){const a=u+rr(-1,1),b=v+rr(-1,1),q=hypot(a,b);if(q>R-r-5)continue;const k=d.canal(a,b);if(k<r+1.5||abs(k-c)>(c>60?99:2.2))continue;if(HI*R*Math.sqrt(1-((q+r*.7)/R)**2)<h+4)continue;if(nearRail(d.x+a,d.z+b)<r+4.5||keep(a,b,r)||lane(d,a,b,laneW+r))continue;P.push([a,b,rnd()])}
  P.sort((a,b)=>a[2]-b[2]);for(const[a,b]of P){if(!s.free(a,b,r+e))continue;const g=grad(d,a,b),i=Math.floor(rnd()*L.length);s.take(a,b,r);place(L[i],d.x+a,d.y,d.z+b,face?atan2(-g[0],-g[1]):rnd()*6,1)}}};
/* the way onto a bridge and off it stays open: ahead metres in front of both ends, w metres beside it */
const I=new T.Matrix4(),BP=V();const atBridge=(x,z,ahead,w)=>[...Q.BRIDGE.list,...Q.WIDE.list].some(b=>{if(hypot(b.x-x,b.z-z)>60)return false;const e=b.m.elements,wide=Q.WIDE.list.includes(b),sx=hypot(e[0],e[2]),sz=hypot(e[8],e[10]);BP.set(x,0,z).applyMatrix4(I.copy(b.m).invert());return abs(BP.z)*sz<15*sz+ahead&&abs(BP.x)*sx<(wide?15:4.6)*sx+w});
/* trees and beds of coral never stand in a street. They fill the gaps between two houses, behind the line of the fronts, or, where no houses are and the square is
   open behind, stand at the very edge of the water, in line with the lamps. The palace avenue stays free too */
const plant=(d,s,v,gap,r,keep=none)=>{const R=d.r-7,C=[];for(let u=-R;u<R;u+=1.5)for(let w=-R;w<R;w+=1.5){if(hypot(u,w)>R)continue;const k=d.canal(u,w),edge=abs(k-r-.9)<.8,row=k>r+8.2&&k<r+10.5;if(edge||row)C.push([row?0:1,rnd(),u,w])}C.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 for(const[edge,,u,w]of C){if(keep(u,w,r)||nearRail(d.x+u,d.z+w)<r+4||lane(d,u,w,r+9)||d===D.crown&&w>0&&abs(u)<33+r||!s.free(u,w,r)||s.G.some(o=>o[2]===v&&hypot(o[0]-u,o[1]-w)<gap)||atBridge(d.x+u,d.z+w,16,r+1.5))continue;
  const H=s.L.filter(o=>o[2]>7&&o[2]<11&&hypot(o[0]-u,o[1]-w)<o[2]+r+(edge?9:2.4));if(edge?H.length:H.length<1)continue;s.G.push([u,w,v]);s.take(u,w,r);place(Array.isArray(v)?pick(v):v,d.x+u,d.y,d.z+w,rnd()*6,1)}};
/* lamps and stalls along the banks */
const along=(d,s,v,c,gap,r,keep,face=false,turn=0)=>{const R=d.r-7;for(let u=-R;u<R;u+=2)for(let w=-R;w<R;w+=2){if(hypot(u,w)>R)continue;const k=d.canal(u,w);if(abs(k-c)>1.2||keep(u,w,r))continue;if(r>1&&nearRail(d.x+u,d.z+w)<r+3||!s.free(u,w,r)||s.G.some(o=>o[2]===v&&hypot(o[0]-u,o[1]-w)<gap))continue;if(lane(d,u,w,r+3)||atBridge(d.x+u,d.z+w,r>1?10:3,r+(r>1?1.5:.6)))continue;s.G.push([u,w,v]);s.take(u,w,r);const g=grad(d,u,w);place(Array.isArray(v)?pick(v):v,d.x+u,d.y,d.z+w,face?atan2(-g[0],-g[1])+turn:rnd()*6,1)}};
/* bridges where the four streets meet a canal, and a few between */
export const BR=[];
const bridge=(d,a,q0,q1,wide,s,ang=a)=>{const L=q1-q0+7,q=(q0+q1)/2,x=d.x+sin(a)*q,z=d.z+cos(a)*q,k=L/30,o={x,y:d.y+2,z,s:1,m:new T.Matrix4().compose(V(x,d.y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),ang),V(wide>2?1:wide,min(1.25,max(.8,k)),k))};(wide>2?Q.WIDE:Q.BRIDGE).list.push(o);s.take(sin(a)*q,cos(a)*q,L*.5+2);BR.push([x,z])};
const spans=(d,s,as,wide=1,from=0)=>{for(const a of as){let q0=null;for(let q=from;q<d.r-6;q+=.5){const c=d.canal(sin(a)*q,cos(a)*q)<0;if(c&&q0===null)q0=q;if(!c&&q0!==null){if(q-q0<46&&q0>from+1)bridge(d,a,q0,q,wide,s);q0=null}}}};
const none=()=>false;
/* room in front of the platforms and their stairs */
const stops=(d,s)=>{for(const l of LINES)for(const o of l.stops)if(o.d===d)for(const q of room(o))s.take(...q)};
export const crown=()=>{const d=D.crown,s=spots();s.G=[];stops(d,s);const keep=(u,v,r)=>hypot(u,v)<150+r||v>0&&abs(u)<30+r;
 spans(d,s,[0],2.6,156);spans(d,s,[PI/2,PI,-PI/2],1.4,122);spans(d,s,[PI/8,-PI/8,3*PI/8,-3*PI/8,5*PI/8,-5*PI/8,7*PI/8,-7*PI/8],1,150);
 fill(d,s,[[Q.HOUSE,16.6,9.6,23,.6,1],[Q.SWIRL,34,8,62,3,0],[Q.SPIRE,33,9,70,2,0],[Q.CORALT,30,8.4,62,1,0],[[Q.PAV],30,9,20,2,0],[Q.HOUSE,28,9.8,23,.4,1]],keep,8);
 /* the four falls at the skin */for(const a of[-1,1])for(const b of[-1,1])s.take(a*208,b*208,17);along(d,s,Q.LAMP,2.2,15,.5,(u,v)=>hypot(u,v)<128);plant(d,s,Q.BED,34,2.6,(u,v,r)=>hypot(u,v)<150+r);plant(d,s,Q.TREE,30,2.4,(u,v,r)=>hypot(u,v)<150+r);
 /* the way to the palace: tall lamps and trees on both sides */
 for(const e of[-1,1])for(let v=158;v<282;v+=17){if(abs(d.canal(e*20,v))<8||d.canal(e*20,v)<0)continue;place(Q.BIGLAMP,e*20,0,v,0,1)}
 for(const e of[-1,1])for(const v of[176,190,250,264])place(pick(Q.TREE),e*27,0,v,rnd()*6,1);
 for(let i=0;i<3;i++){const a=(i+1)*PI/2;place(Q.FOUNT,sin(a)*184,0,cos(a)*184,0,1.2)}return s};
export const quarters=()=>{
 {const d=D.market,s=spots();s.G=[];stops(d,s);spans(d,s,[PI/2],1.1,-60);for(const v of[-95,-50,60,105]){const c=34*sin(v*.026+.5);BR.push([d.x+c,d.z+v]);const x=d.x+c,z=d.z+v;Q.BRIDGE.list.push({x,y:d.y+2,z,s:1,m:new T.Matrix4().compose(V(x,d.y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),PI/2-.35*cos(v*.026+.5)),V(1,1,27/30))});s.take(c,v,15)}
  s.take(-92,0,22);fill(d,s,[[Q.HOUSE,16.6,9.6,23,.2,1],[Q.SWIRL,36,8,62,3,0],[Q.CORALT,52,8.4,62,2,0],[Q.HOUSE,32,9.6,23,.6,1],[[Q.PAV],55,9,20,3,0],[Q.HOUSE,80,9.8,23,3,1]],none,6);along(d,s,Q.STALL,8.2,9,3.6,none,true);along(d,s,Q.LAMP,2.2,14,.5,none);plant(d,s,Q.TREE,30,2.4,none);place(Q.FOUNT,d.x-92,d.y,d.z,0,1.6)}
 {const d=D.harbour,s=spots();s.G=[];stops(d,s);s.take(0,0,76);spans(d,s,[0,PI],1.1,80);for(const e of[-1,1])for(const v of[96,136]){}for(const[u,v,a]of[[0,112,PI/2],[0,146,PI/2],[104,0,0],[142,0,0],[-104,0,0],[-142,0,0]]){const w=v?26:18,k=(w+8)/30,x=d.x+u,z=d.z+v;Q.BRIDGE.list.push({x,y:d.y+2,z,s:1,m:new T.Matrix4().compose(V(x,d.y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),a),V(1,1.1,k))});s.take(u,v,18)}
  fill(d,s,[[Q.HOUSE,24,9.6,23,.4,1],[Q.SPIRE,44,9,70,3,0],[Q.SWIRL,42,8,62,3,0],[Q.HOUSE,46,9.6,23,1,1],[Q.CORALT,66,8,60,2,0]],none,7);along(d,s,Q.LAMP,2.4,15,.5,none);plant(d,s,Q.BED,32,2.6,none)}
 {const d=D.pearl,s=spots();s.G=[];stops(d,s);s.take(52,-6,30);spans(d,s,[PI/2],1.1,-60);spansAcross(d,s,0,[-78,-34,34,78]);fill(d,s,[[Q.HOUSE,16.6,9.6,23,.4,1],[Q.SPIRE,38,9,64,2,0],[Q.SWIRL,34,8,60,2,0],[Q.HOUSE,34,9.6,23,1,1],[[Q.PAV],62,9,20,16,0]],none,5);along(d,s,Q.LAMP,2.2,14,.5,none);plant(d,s,Q.TREE,26,2.4,none);plant(d,s,Q.BED,30,2.6,none)}
 {const d=D.coral,s=spots();s.G=[];stops(d,s);s.take(0,-60,22);spansAcross(d,s,1,[-78,-34,34,78]);fill(d,s,[[Q.CORALT,15,8.6,60,1.4,0],[Q.HOUSE,17,9.6,23,.6,1],[Q.CORALT,40,8.6,60,1,0],[Q.HOUSE,38,9.6,23,1,1]],none,5);along(d,s,Q.LAMP,2.2,14,.5,none);plant(d,s,Q.TREE,18,2.4,none);plant(d,s,Q.BED,18,2.6,none)}
 for(const[id,q,w]of[['star',88,1.1],['tide',74,1]]){const d=D[id],s=spots();s.G=[];stops(d,s);const keep=(u,v,r)=>hypot(u,v)<q+r;spans(d,s,[0,PI/2,PI,-PI/2],w,id==='star'?62:50);fill(d,s,id==='star'?[[Q.HOUSE,33,9.6,23,3,1],[Q.SPIRE,36,9,60,8,0],[Q.SWIRL,34,8,50,8,0]]:[[Q.CORALT.slice(0,1),20,8,40,12,0],[[Q.PAV],19,8.6,17,14,0]],keep,7);along(d,s,Q.LAMP,2.4,15,.5,(u,v)=>hypot(u,v)<q-14);plant(d,s,Q.TREE,24,2.4,(u,v)=>hypot(u,v)<q-10);plant(d,s,Q.BED,22,2.6,(u,v)=>hypot(u,v)<q-10)}
};
const spansAcross=(d,s,side,L)=>{for(const w of L){/* find the canal where this line crosses it */let a=null,b=null;for(let t=-70;t<=70;t+=.5){const c=side?d.canal(w,t):d.canal(t,w);if(c<0){a??=t;b=t}}if(a===null)continue;const m=(a+b)/2,u=side?w:m,v=side?m:w,x=d.x+u,z=d.z+v;Q.BRIDGE.list.push({x,y:d.y+2,z,s:1,m:new T.Matrix4().compose(V(x,d.y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),side?0:PI/2),V(.9,.9,(b-a+8)/30))});s.take(u,v,(b-a)/2+4)}};
