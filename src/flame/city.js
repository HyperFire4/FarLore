/* Laying out the Flame Kingdom: what stands where */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,rnd,rr,pick,V} from '../world/palette.js';
import {M4,put,box,cyl,lathe,tube,at,clump,rim as _r,soft} from '../world/kit.js';
import {chunk,rock} from '../world/blocks.js';
import {mkVar,place,mkGround} from '../world/instancing.js';
import {lamps,solid,obbs,wall,block,cover,covered} from '../world/solids.js';
import {portalShape,portalDisc} from '../world/portal.js';
import {L0,L1,L2,L3,VOL,MESAS,RZ,RY,STREETS,DISCS,H,paved,river,ash,WATER} from './land.js';
import {TAU,ST1,ST2,ST3,GOLD,GOLD2,COP,RED,DARK,LEAF,CLAY,arcade,column,awin,gdome,hip,awning,bush,banner,hanging,tongue,crest,steps,minaret,archG} from './kit.js';
import {rail,makeHomes} from './homes.js';
import {flame,smoke,lavaFall,pool,initTrees,FL} from './nature.js';
import * as M from './monuments.js';
import {palace} from './palace.js';

let BAL,BRZ,LMP,BAN,G,TR,HOMES;
export const PORTAL={x:0,z:50,y:0,ry:PI};
/* railing from one point to another, sloping if the ends differ */
export const rails=(x0,y0,z0,x1,y1,z1)=>{const L=hypot(x1-x0,z1-z0),n=max(1,Math.round(L/4)),ux=(x1-x0)/L,uz=(z1-z0)/L,k=L/n/4;for(let i=0;i<n;i++){const t=(i+.5)/n,x=mix(x0,x1,t),y=mix(y0,y1,t),z=mix(z0,z1,t),m=new T.Matrix4().makeBasis(V(ux*k,(y1-y0)/L*k,uz*k),V(0,1,0),V(-uz,0,ux)).setPosition(x,y,z);BAL.list.push({x,y,z,s:1,m})}};
export const fireBowl=(x,z,s=1,y=H(x,z))=>{place(BRZ,x,y,z,0,s);flame(x,y+1.62*s,z,1.15*s);solid.push({x,z,r:1.1*s,top:y+3,bot:-99,hard:0})};
export const lamp=(x,z,y=H(x,z))=>{place(LMP,x,y,z,rnd()*6,1);lamps.push(V(x,y+4.4,z));solid.push({x,z,r:.35,top:y+5,bot:-99,hard:0})};
export const flag=(x,z,ry=0,y=H(x,z))=>{place(BAN,x,y,z,ry,1);solid.push({x,z,r:.3,top:y+7,bot:-99,hard:0})};

export const designs=()=>{
 BAL=mkVar(()=>rail(0,0,0,3.7,0,1),()=>{box(ST2,0,0,.1,0,4,.2,.34);box(ST1,0,0,1,0,4,.2,.38);for(let i=-1;i<=1;i++)box(ST1,0,i*1.4,.55,0,.25,.8,.25)},55,620);
 BRZ=mkVar(M.brazier,()=>put(lathe([[.6,0],[.2,.5],[.2,1.3],[1,1.8],[0,1.7]],7),ST1,0),70,500);
 LMP=mkVar(()=>{put(lathe([[.34,-1],[.34,.2],[.16,.4],[.1,.7],[.08,3.6],[.2,3.8]],8),DARK,0);put(lathe([[.16,3.8],[.36,4.1],[.4,4.7],[.3,4.9]],6,1),'#ffb83a',5);put(lathe([[.5,4.85],[.3,5.15],[.08,5.4],[0,5.8]],6,1),GOLD,10);for(let i=0;i<6;i++){const a=i/6*TAU;put(new T.BoxGeometry(.05,.8,.05),DARK,0,M4(sin(a)*.38,4.45,cos(a)*.38))}},null,90,90);
 BAN=mkVar(()=>banner(0,-.2,0,7),()=>{put(new T.CylinderGeometry(.1,.12,7,5),DARK,0,M4(0,3.4,0));put(new T.PlaneGeometry(1.6,3.8),RED,0,M4(0,4.4,.14))},80,420);
 G=mkGround(ST3,ST2);TR=initTrees();HOMES=makeHomes()};

export const south=()=>{
 /* portal terrace, looking over the sea */
 PORTAL.y=H(0,50);chunk(()=>at(0,PORTAL.y,50,PI,()=>portalShape(ST1,ST3,GOLD,'#ff5a1f',10)),600);portalDisc(0,PORTAL.y,50,PI,'#0f7a8a','#2fc4b8','#e8fff0');obbs.push({x:0,z:50,c:1,s:0,hx:8,hz:5,top:20,bot:-99,R:10,hard:0});
 const N=26,R=27;for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU,z=34+cos((a+b)/2)*R;if(z<14||z>50&&abs(abs(sin((a+b)/2)*R)-15)<3.6)continue;rails(sin(a)*R,H(sin(a)*R,34+cos(a)*R),34+cos(a)*R,sin(b)*R,H(sin(b)*R,34+cos(b)*R),34+cos(b)*R)}
 for(const s of[-1,1]){fireBowl(s*8.6,46,1.5);fireBowl(s*20,20,1.3);chunk(()=>M.beacon(s*23,H(s*23,44)-.2,44,1.3,15,3.6),700)}
 /* triumphal arch over the avenue */
 chunk(()=>at(0,H(0,-14)-.1,-14,0,M.triumph),1400);wall(0,-14,0,24,6);
 /* bridges over the lava river. The middle one carries four great beacons and rows of banners */
 const BB=[];let Yb;chunk(()=>{Yb=M.bridge(0,-136,L0+.12,-199,L1+.12,22,{arch:1.6,n:3})},1600);for(const s of[-1,1]){const x=s*10.6;for(let i=0;i<6;i++)rails(x,Yb(i*.148),-136-9.32*i,x,Yb((i+1)*.148),-136-9.32*(i+1));
  for(const t of[1/3,2/3]){const z=-136-63*t;BB.push(()=>{box(ST1,2,s*13.6,Yb(t)-3,z,6,7,6.4);box(ST3,0,s*13.6,Yb(t)+.55,z,6.6,.5,7);M.beacon(s*13.7,Yb(t)+.7,z,1.4,17,4.4)})}for(const t of[.1,.21,.44,.56,.79])flag(s*9.7,-136-63*t,0,Yb(t)-.1)}
 chunk(()=>BB.forEach(f=>f()),1300);
 for(const s of[-1,1]){let y;const z0=RZ(s*118)+24,L=199+z0;chunk(()=>{y=M.bridge(s*118,z0,H(s*118,z0+1)+.1,-199,L1+.1,9,{arch:2,n:2})},900);for(const e of[-1,1])for(let i=0;i<5;i++)rails(s*118+e*4.2,y(i*.19),z0-L*.19*i,s*118+e*4.2,y((i+1)*.19),z0-L*.19*(i+1))}
 for(const s of[-1,1])obbs.push({x:s*118,z:-168,c:1,s:0,hx:6,hz:34,top:20,bot:-99,R:31,hard:0});obbs.push({x:0,z:-168,c:1,s:0,hx:18,hz:35,top:20,bot:-99,R:37,hard:0});
 /* embankment along the river, with railings */
 for(const e of[-1,1])for(let x=-226;x<226;x+=8){const X=x+4;if(abs(X)<20||e<0&&abs(X)<42||abs(abs(X)-118)<9)continue;const z0=RZ(x)+e*20.6,z1=RZ(x+8)+e*20.6;rails(x,H(x,z0)-.05,z0,x+8,H(x+8,z1)-.05,z1);if(((x+226)/8|0)%4===1)lamp(X,RZ(X)+e*22.6)}
 /* small squares with fountains where the lanes cross */
 for(const s of[-1,1])for(const z of[-62]){chunk(()=>M.fountain(s*118,H(s*118,z)-.1,z,.82,3),500);solid.push({x:s*118,z,r:4.2,top:20,bot:-99,hard:0})}
 for(let z=-26;z>-128;z-=13)for(const s of[-1,1]){((z+26)/13)%2?flag(s*8,z):fireBowl(s*8,z,1)}
};
export const plaza=()=>{const y=L1;
 chunk(()=>at(0,y,-256,0,()=>{for(let i=0;i<3;i++)put(new T.CylinderGeometry(13.6-i*.7,13.6-i*.7,1.4,40),i%2?ST2:ST1,2,M4(0,-.5+i*.34,0));put(lathe([[11.4,0],[11.4,1.6],[10.9,1.9],[10.3,1.8],[10.3,.6],[0,.6]],40),ST1,2,M4(0,.4,0));soft(()=>put(new T.CylinderGeometry(10.35,10.35,.05,40),'#7fdcf0',14,M4(0,1.6,0)));put(lathe([[5,0],[5,2],[4.2,2.4],[3.9,5.6],[4.6,6],[4.6,6.6],[0,6.6]],10,1),ST1,2,M4(0,.4,0));for(let i=0;i<5;i++)M.panel(sin((i+.5)/5*TAU)*3.85,3.2,cos((i+.5)/5*TAU)*3.85,2.4,2.6,(i+.5)/5*TAU);for(let i=0;i<10;i++){const a=i/10*TAU,h=2.8;soft(()=>{const g=new T.PlaneGeometry(.9,1,2,10),p=g.attributes.position;for(let j=0;j<p.count;j++){const t=.5-p.getY(j);p.setXYZ(j,p.getX(j),h+2.2*t-5.8*t*t+.3,4.6+t*4.4)}g.computeVertexNormals();put(g,'#bff0ff',6,M4(0,0,0,[1,1,1],[0,a,0]))})}
  put(lathe([[4.3,-.4],[4.3,.45],[4,.6],[0,.6]],16,1),GOLD,10,M4(0,7,0));}),1000);M.king(0,y+7.6,-256,1);solid.push({x:0,z:-256,r:14,top:40,bot:-99,hard:0});
 for(const s of[-1,1]){chunk(()=>{for(const z of[-228,-284])M.fountain(s*30,y-.1,z,1.15,3)},700);for(const z of[-228,-284])solid.push({x:s*30,z,r:6,top:20,bot:-99,hard:0});for(const z of[-300])chunk(()=>M.beacon(s*22,y,z,1.7,24,5),1400);for(const z of[-300])solid.push({x:s*22,z,r:3.4,top:40,bot:-99,hard:0});
  for(const z of[-240,-272])fireBowl(s*19,z,1.2)}
 /* cathedral in the west, arena in the east */
 at(-158,y-.05,-258,PI/2,M.cathedral);obbs.push({x:-160,z:-258,c:0,s:1,hx:32,hz:36,top:90,bot:-99,R:48,hard:0});
 at(156,y,-264,-PI/2,M.arena);solid.push({x:156,z:-264,r:43,top:30,bot:-99,hard:0});
 chunk(()=>at(66,y-2,-324,0,M.clock),1500);obbs.push({x:66,z:-324,c:1,s:0,hx:8,hz:8,top:60,bot:-99,R:11.4,hard:0});smoke(71,y+34,-320,2.2,22,9,'#fff6e8');chunk(()=>M.beacon(-66,y,-324,2.6,42,7),1500);solid.push({x:-66,z:-324,r:5.4,top:60,bot:-99,hard:0});
};
export const cliff=()=>{const y=L1;
 /* great stair up to the goddess gate */
 chunk(()=>{steps(0,y,-308.6,32,60,{rise:.302,run:.6,deep:2});box(ST2,11,0,L2-3.9,-349.4,35.6,8.1,10);for(const s of[-1,1])for(let i=0;i<4;i++)box(i%2?ST2:ST1,2,s*17.4,y+(i+1)*2.4-1.8,-313-i*9.2,3,(i+1)*4.8+2,9.4)},900);
 for(const s of[-1,1])for(let i=0;i<4;i++){const z=-313-i*9.2,t=y+(i+1)*4.8-.8;fireBowl(s*17.4,z,1.05,t)}
 obbs.push({x:0,z:-327,c:1,s:0,hx:20,hz:20,top:50,bot:-99,R:28,hard:0});
 /* the gate itself, with the torch goddess standing on it */
 chunk(()=>at(0,L2-.1,-362,0,()=>{M.openWall(ST1,0,0,0,92,20,13,[[-38,8,13],[-25,8,13],[0,14,17.4],[25,8,13],[38,8,13]]);box(ST3,0,0,20.2,0,93.6,1.1,14.6);M.openWall(ST1,0,0,0,30,27,16,[[0,14,17.4]]);box(ST3,0,0,27.3,0,32,1.3,18);for(const e of[-1,1]){crest(0,17.2,e*8.4,13,9,e>0?0:PI,GOLD,9);for(const s of[-1,1]){M.panel(s*31.5,2.6,e*6.6,3.4,13,e>0?0:PI);M.panel(s*18,2.6,e*6.6,3.4,13,e>0?0:PI);M.panel(s*11.8,4,e*8.1,3.2,17,e>0?0:PI)}}
  for(const s of[-1,1]){rail(s*31,20.8,6.6,29,0,1.2);rail(s*31,20.8,-6.6,29,0,1.2);for(const x of[18,45]){put(lathe([[1.4,0],[1.1,1],[2.2,2.2],[2.6,3.2],[2.2,3.1],[0,2.4]],12),BR,10,M4(s*x,20.7,0));flame(s*x,23.2,0,3.4)}}
  put(lathe([[12,0],[12,2],[10.6,2.6],[10.6,5],[11.4,5.6],[11.4,6.4],[0,6.4]],8,1),ST2,2,M4(0,27.8,0))}),1500);
 M.goddess(0,L2+34.1,-362,1.12);obbs.push({x:0,z:-362,c:1,s:0,hx:48,hz:11,top:120,bot:-99,R:50,hard:0});
 /* cliff wall of blind arches on both sides, then aqueducts pouring lava */
 for(const s of[-1,1]){chunk(()=>{box(ST2,2,s*56,y+8,-346.6,76,20.4,4);arcade(ST1,s*56,y-2,-343.6,76,20.6,8,2.4,{w:.72,h:15,pt:1});for(let i=0;i<8;i++)i%2&&M.panel(s*56-33.25+i*9.5,y+1.5,-344.4,3.6,9)},900);rails(s*19,L2+.1,-344,s*94,L2+.1,-344);
  chunk(()=>at(s*180,y,-338.6,0,()=>M.aqueduct(172,[-66,-44,-22,0,22,44,66],27)),1500);obbs.push({x:s*180,z:-338,c:1,s:0,hx:88,hz:12,top:60,bot:-99,R:90,hard:0});
  chunk(()=>at(s*96,y-3,-338.6,0,()=>{box(ST1,2,0,16,0,9,34,9);box(ST3,0,0,33.4,0,10.4,1.2,10.4);for(let i=0;i<4;i++){const a=i*PI/2;awin(sin(a)*4.52,20,cos(a)*4.52,2.4,8,a,12)}gdome(0,34,0,4.6,{n:18})}),1300);
  for(let x=100;x<266;x+=8)rails(s*x,H(s*x,-325.6)-.05,-325.6,s*(x+8),H(s*(x+8),-325.6)-.05,-325.6)}
};
const BR=M.BRONZE;
export const upper=()=>{const y=L2;
 for(let z=-380;z>-426;z-=11)for(const s of[-1,1])fireBowl(s*13.5,z,1.1);
 /* phoenix terrace in the west */
 {const cx=-172,cz=-431,t=38;chunk(()=>{put(lathe([[31.6,0],[31.6,1.6],[30.6,2],[30.6,t-y+1.6],[31.8,t-y+2],[31.8,t-y+2.8],[0,t-y+2.8]],48),ST1,2,M4(cx,y-3,cz));put(new T.CylinderGeometry(31.6,31.6,.1,48),ST2,11,M4(cx,t-.14,cz));for(let i=0;i<26;i++){const a=(i+.5)/26*TAU;if(abs(a>PI?a-TAU:a)<.3)continue;awin(cx+sin(a)*30.4,y,cz+cos(a)*30.4,3.6,6,a,i%2?12:5);column(cx+sin(i/26*TAU)*31.2,y-2,cz+cos(i/26*TAU)*31.2,.5,t-y+1.4,ST2,8)}steps(cx,y-.1,-386.9,18,27,{rise:.3,run:.46,deep:2})},1200);
  chunk(()=>{for(let i=0;i<=16;i++){const a=mix(PI*.5,PI*1.5,i/16);column(cx+sin(a)*28,t-.2,cz+cos(a)*28,.72,15,ST1,10);if(i<16){const b=mix(PI*.5,PI*1.5,(i+.5)/16),L=28*PI/16;box(ST3,0,cx+sin(b)*28,t+15.4,cz+cos(b)*28,L+.9,1.5,2,b);rail(cx+sin(b)*28,t+16.1,cz+cos(b)*28,L,b);if(i%3===1)hanging(cx+sin(b)*27.05,t+14.9,cz+cos(b)*27.05,2.2,8,b+PI)}}},1200);
  chunk(()=>at(cx,t,cz-7,0,()=>{put(lathe([[11,-1],[11,1],[9.6,1.4],[8.6,5],[7.4,7.6],[5.6,8.6],[0,8.6]],9,1),ST2,2);crest(0,.6,8.9,9,6,0)}),900);M.phoenix(cx,t+8.6,cz-7,1.12);chunk(()=>at(cx,t,cz+13.4,0,M.armillary,.92),900);
  for(const s of[-1,1])for(const a of[.62,1.5]){chunk(()=>M.beacon(cx+s*sin(a)*28,t-.2,cz+cos(a)*28,1.5,20,4.6),1200)}
  for(let i=0;i<24;i++){const a=i/24*TAU,b=(i+1)/24*TAU,m=(a+b)/2,q=m>PI?m-TAU:m;if(abs(q)<.4)continue;rails(cx+sin(a)*30.6,t,cz+cos(a)*30.6,cx+sin(b)*30.6,t,cz+cos(b)*30.6)}
  for(const s of[-1,1]){const a=s*.75;chunk(()=>{lavaFall(cx+sin(a)*31.4,t-1.5,cz+cos(a)*31.4,3.4,7.4,a,9,1.6);tongue(cx+sin(a)*31.7,t-1.4,cz+cos(a)*31.7,3,3.2,.3,GOLD,10,a);put(lathe([[4,-1],[4,.6],[3.6,.8],[3.3,.7],[3.2,.2],[0,.2]],16),ST1,2,M4(cx+sin(a)*34,y,cz+cos(a)*34));pool(cx+sin(a)*34,y+.5,cz+cos(a)*34,3.25)},700)}
  solid.push({x:cx,z:cz,r:38,top:90,bot:-99,hard:0})}
 /* golden springs in the east */
 {const cx=172,cz=-424,L=[[0,-22,15,11.6],[-17,-14,10,8.4],[14,-8,12,7.6],[-9,-1,11,5.4],[11,9,11,4.2],[-19,8,9,3],[-3,15,10,2.2],[15,24,8,1.3],[-12,24,8,1]];chunk(()=>at(cx,y,cz,0,()=>M.springs(L)),1000);chunk(()=>{const F=(a,b,w)=>{const[A,B]=[L[a],L[b]],q=atan2(B[0]-A[0],B[1]-A[1]);const X=cx+A[0]+sin(q)*A[2]*.98,Z=cz+A[1]+cos(q)*A[2]*.98;soft(()=>lavaFall(X,y+A[3]-.1,Z,w,A[3]-B[3]+.3,q,9,.7))};F(0,1,3);F(0,2,3.4);F(1,3,2.6);F(2,4,3);F(3,5,2.4);F(3,6,2.6);F(4,7,2.4);F(5,8,2)},700);
  for(const[x,z]of[[-30,-20],[31,4]])chunk(()=>at(cx+x,H(cx+x,cz+z)+.1,cz+z,0,()=>M.kiosk(5,8)),900);solid.push({x:cx,z:cz,r:40,top:60,bot:-99,hard:0});for(const[x,z]of[[0,-22],[-17,-14],[14,-8]])smoke(cx+x,y+9,cz+z,1.8,14,5,'#fff4da')}
 /* royal stair and the palace */
 chunk(()=>{const n=106;steps(0,y,-429,30,n,{rise:(L3-L2+.1)/n,run:.52,deep:2.4});box(ST2,11,0,L3-3.9,-488,36,8.1,8.4);for(const s of[-1,1])for(let i=0;i<7;i++){const h=(i+1)*(L3-L2)/7;box(i%2?ST2:ST1,2,s*16.6,y+h/2-1,-433-i*7.87,3.2,h+2.8,8)}},1600);for(const s of[-1,1])for(let i=0;i<7;i++)fireBowl(s*16.6,-433-i*7.87,1.05,y+(i+1)*(L3-L2)/7+.35);
 obbs.push({x:0,z:-458,c:1,s:0,hx:20,hz:31,top:90,bot:-99,R:37,hard:0});
 for(const s of[-1,1]){chunk(()=>{box(ST2,2,s*76,(L2+L3)/2-1,-487.5,116,L3-L2+3,5);arcade(ST1,s*76,L2-1.5,-484.2,116,16,11,2.6,{w:.72,h:12,pt:1});arcade(ST1,s*76,L2+14.4,-484.8,116,L3-L2-13.6,11,2,{w:.7,h:13,pt:1});for(let i=0;i<11;i+=2){hanging(s*76-52.7+i*10.54,L3-4,-483.82,3,10);}},1500);rails(s*20,L3+.4,-485.4,s*134,L3+.4,-485.4)}
 for(const s of[-1,1])obbs.push({x:s*76,z:-486,c:1,s:0,hx:60,hz:5,top:90,bot:-99,R:60,hard:0});
 at(0,L3,-590,0,palace);obbs.push({x:0,z:-602,c:1,s:0,hx:97,hz:60,top:200,bot:-99,R:115,hard:0},{x:0,z:-685,c:1,s:0,hx:34,hz:32,top:200,bot:-99,R:47,hard:0});
 chunk(()=>M.fountain(-35,L3-.1,-522,1.5,3),900);chunk(()=>M.fountain(35,L3-.1,-522,1.5,3),900);for(const s of[-1,1]){solid.push({x:s*35,z:-522,r:8,top:90,bot:-99,hard:0});for(const x of[24,70,96])fireBowl(s*x,-500,1.3)}
 /* volcano smoke */
 smoke(VOL.x,VOL.top-8,VOL.z,34,210,34,'#8a5a50');smoke(VOL.x+10,VOL.top-14,VOL.z,22,120,16,'#ff9a4a');for(let i=0;i<9;i++){const a=i/9*TAU;flame(VOL.x+cos(a)*16,VOL.lake-3,VOL.z+sin(a)*16,17+6*(i%3),{h:1.9,dark:1})}
};
/* ---- homes ---- */
const clash=(x,z,ry,hx,hz)=>{const c=cos(ry),s=sin(ry);for(const o of obbs){const dx=x-o.x,dz=z-o.z;if(hypot(dx,dz)>o.R+hypot(hx,hz))continue;const T1=[[c,-s,hx],[s,c,hz]],T2=[[o.c,-o.s,o.hx],[o.s,o.c,o.hz]];let sep=false;for(const[ax,az]of[...T1,...T2]){const r=T1.reduce((q,v)=>q+v[2]*abs(v[0]*ax+v[1]*az),0)+T2.reduce((q,v)=>q+v[2]*abs(v[0]*ax+v[1]*az),0);if(abs(dx*ax+dz*az)>r){sep=true;break}}if(!sep)return true}
 for(const o of solid){const dx=o.x-x,dz=o.z-z,u=dx*c-dz*s,w=dx*s+dz*c;if(hypot(max(0,abs(u)-hx),max(0,abs(w)-hz))<o.r+.2)return true}return false};
let count=0;export const homes=()=>count;
const tryHome=(x,z,ry,v,gap=.8)=>{const{w,d}=v.o,hx=w/2+.5,hz=d/2+.5,c=cos(ry),s=sin(ry);if(clash(x+s*.7,z+c*.7,ry,hx+gap,hz+1.2))return false;for(const u of[-1,0,1])for(const q of[-1,0,1]){const X=x+u*hx*c+q*hz*s,Z=z-u*hx*s+q*hz*c;if(paved(X,Z)<.25||river(X,Z)[0]<5||ash(X,Z)>.5||H(X,Z)<4)return false}
 const o=G.seat(x,z,ry,hx,hz);if(!o)return false;place(v,x,o.f-.3,z,ry,1);v.list.at(-1).base=G.settle(o,x,z,ry,hx,hz,0,2.4);wall(x,z,ry,hx,hz,o.f+v.o.h,-99);count++;return true};
export const city=()=>{let k=0;
 for(const[a,b,c,d,w]of STREETS){if((w>10||w===8)&&b<-300)continue;const L=hypot(c-a,d-b),ux=(c-a)/L,uz=(d-b)/L;for(const s of[-1,1]){const nx=-uz*s,nz=ux*s,ry=atan2(-nx,-nz);for(let t=5;t<L-2;){const v=HOMES[(k*7+(k>>3))%HOMES.length],off=w+v.o.d/2+2.3;if(tryHome(a+ux*(t+v.o.w/2)+nx*off,b+uz*(t+v.o.w/2)+nz*off,ry,v)){t+=v.o.w+1.7;k++}else{t+=2.2;if(t%3<1)k++}}}}
 /* second rows and hillsides, turned towards the middle of the city */
 for(let i=0;i<5200&&count<520;i++){const x=rr(-330,330),z=rr(-470,26),p=paved(x,z);if(p<7)continue;const ry=Math.round((abs(x)>150?atan2(-x,-(z+60)*.4):0)/(PI/8))*(PI/8)+(z<-150&&z>-330?0:0);tryHome(x,z,ry,pick(HOMES),1.3)}
 /* tall towers with golden caps give the hills a skyline */
 const T9=[];let n=0;for(let i=0;i<900&&n<26;i++){const x=rr(-320,320),z=rr(-465,10);if(paved(x,z)<4||river(x,z)[0]<8||ash(x,z)>.4||H(x,z)<5||abs(x)<30)continue;const a=[0,1,2,3].map(q=>H(x+cos(q*PI/2)*4,z+sin(q*PI/2)*4));if(max(...a)-min(...a)>2.4||clash(x,z,0,4.4,4.4))continue;const y=min(...a),g=(x<-110?0:x<110?1:2)+(z<-210?3:0);(T9[g]??=[]).push([x,y,z,rr(1.9,2.5),rr(24,38)]);solid.push({x,z,r:4,top:y+40,bot:-99,hard:0});n++}
 /* drawn district by district, to save drawing work */
 for(const g of T9)if(g)chunk(()=>g.forEach(a=>minaret(...a)),900)};
export const green=()=>{const ok=(x,z,r)=>paved(x,z)>r+.3&&river(x,z)[0]>4&&ash(x,z)<.45&&H(x,z)>3.4&&!clash(x,z,0,r,r)&&abs(H(x+2,z)-H(x-2,z))<3.4&&abs(H(x,z+2)-H(x,z-2))<3.4;
 /* street trees, lamps and bowls of fire */
 for(const[a,b,c,d,w]of STREETS){const L=hypot(c-a,d-b),ux=(c-a)/L,uz=(d-b)/L;for(let t=7;t<L;t+=15)for(const s of[-1,1]){const x=a+ux*t-uz*s*(w+.9),z=b+uz*t+ux*s*(w+.9);if(ok(x,z,.2))((t/15|0)%3===0&&w>4.5)?fireBowl(x,z,.9):lamp(x,z)}for(let t=13;t<L;t+=17)for(const s of[-1,1]){const x=a+ux*t-uz*s*(w+2.1),z=b+uz*t+ux*s*(w+2.1);if(ok(x,z,1))(w>8||rnd()<.35)?TR.cypress(x,z,rr(.9,1.25)):TR.tree(x,z,rr(.72,.95))}}
 for(let i=0;i<11;i++){const a=i/11*TAU;for(const r of[53])ok(sin(a)*r,-256+cos(a)*r,1.2)&&abs(sin(a))<.93&&TR.tree(sin(a)*r,-256+cos(a)*r,1.15,LEAF[i%3])}
 let n=0;for(let i=0;i<6000&&n<430;i++){const x=rr(-400,400),z=rr(-760,60);if(!ok(x,z,1.6))continue;rnd()<.36?TR.cypress(x,z,rr(.9,1.6)):TR.tree(x,z,rr(.85,1.55));n++}
 /* the palace gardens */
 for(const s of[-1,1])for(let i=0;i<7;i++){const x=s*(100+(i%2)*9),z=-502-i*20;if(!clash(x,z,0,1,1)&&H(x,z)>L3-3)i%3?TR.tree(x,z,1.2,LEAF[i%3]):TR.cypress(x,z,1.5)}
 for(const s of[-1,1]){for(const[x,z,k]of[[28.6,-567,1.15],[34.4,-567,1.3],[40.4,-567,1.1],[66,-553,1.5],[78,-553,1.3],[90,-553,1.5],[60,-500,1.2],[84,-500,1.3]])TR.cypress(s*x,z,k);TR.tree(s*84,-540,1.35,LEAF[0]);TR.tree(s*97,-548,1.1,LEAF[1])}
 /* bushes and rocks */
 for(let i=0,m=0;i<4000&&m<900;i++){const x=rr(-340,340),z=rr(-480,56);if(!ok(x,z,.5))continue;clump(x,H(x,z)+.3,z,rr(.6,1.5),pick([...pick(LEAF),'#8fae3a','#6f9f34','#8fae3a']),.75);m++}
 for(let k=0;k<8;k++)chunk(()=>{for(let i=0;i<16;i++){const x=rr(-440,440),z=rr(-800,60);if(paved(x,z)<3||river(x,z)[0]<1.5||H(x,z)<0||clash(x,z,0,1.6,1.6))continue;const s=rr(.7,2.6);rock(x,H(x,z)+s*.15,z,s*rr(.8,1.3),s*rr(.6,1.1),s,ash(x,z)>.3?'#5a4450':'#c98a52')}},520)
};
