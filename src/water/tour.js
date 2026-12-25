/* The ships of Leviathan Harbour. Whoever presses the button beside a ship in its berth goes on board, and it takes him round the whole kingdom: past the gate, the arena,
   the reactor and the temple, over the dome of the crown, and home again. The view follows from outside and keeps each sight behind the ship.
   When nobody is about, the ship in the middle berth makes the same journey by itself */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V} from '../world/palette.js';
import {HARB} from './land.js';
import {TAKEN} from './taken.js';

/* scale, height of a ship's middle in its berth, distance from the middle of the bay, and the angles of the berths */
export const SHIPS=1.2,LIE=-3.2,DOCK=70,BERTH=[-1.12,-.56,0,.56,1.12];
const Y0=HARB.y+LIE,PACE=33,TURN=9,INN=15,TAU=PI*2,tn=x=>atan2(sin(x),cos(x));
/* the bay opens to the west: a point r metres from its middle towards berth angle b, and the way a ship looks that lies there */
const spot=(b,r,o={})=>{o.x=HARB.x+cos(b)*r;o.z=HARB.z+sin(b)*r;return o},look=b=>-PI/2-b;
/* the round trip: x, height, z */
const ROUTE=[[590,-20,640],[450,26,655],[330,52,700],[190,66,745],[20,62,800],[-160,48,775],[-330,46,705],[-470,58,565],[-570,62,480],[-700,56,420],[-800,50,250],[-805,62,60],[-775,58,-140],[-755,48,-330],[-770,62,-510],[-660,90,-690],[-460,118,-830],[-230,140,-950],[0,152,-985],[220,158,-930],[330,185,-770],[260,245,-540],[130,318,-310],[30,352,-90],[60,340,130],[210,290,300],[420,225,270],[610,185,30],[770,140,-70],[910,98,30],[985,62,210],[1030,46,410],[1050,48,600],[1015,46,790],[880,40,885],[720,36,900],[570,18,850],[480,-4,765],[475,-18,690],[540,-30,662],[640,-40,660],[724,Y0,660]];
/* what is shown on the way: name, place, height one looks at, first and last point of the route */
const SIGHTS=[['Gate of the tides',0,640,30,2,5],['Tidal Arena',-655,640,30,6,9],['Abyss Reactor',-930,-330,-20,11.4,14.6],['Temple of the tide',0,-812,70,16,19.6],['Dome of the crown',0,0,150,20.6,25],['Hall of the stars',566,-236,60,26,28.2],['Eastern lookout',850,20,0,28.6,30],['Leviathan Terminal',922,660,-10,31,34],['Lighthouse of the harbour',649,731,0,34.6,37]];
let tours=[];export const SH=BERTH.map((b,k)=>({k,b,ph:'dock',s:0,t:0,x:0,y:0,z:0,a:0,p:0,r:0,v:0,pts:[{},{},{}]}));
const tourOf=k=>tours[k]??=(()=>{const b=BERTH[k],q=(r,y)=>{const o=spot(b,r);return V(o.x,HARB.y+y,o.z)},cv=new T.CatmullRomCurve3([q(DOCK,LIE),q(52,LIE),q(30,-1),V(HARB.x-22,HARB.y+3,HARB.z-sin(b)*9),V(HARB.x-80,HARB.y+10,HARB.z-4),...ROUTE.map(p=>V(...p))],false,'centripetal');cv.arcLengthDivisions=1800;const L=cv.getLength(),N=cv.points.length-1,U=cv.getLengths(),at=i=>{/* metres along the way at point i of the route */const t=(i+5)/N*(U.length-1),j=Math.floor(t);return mix(U[j],U[min(U.length-1,j+1)],t-j)};return{cv,L,S:SIGHTS.map(([n,x,z,y,a,b])=>({n,x,y,z,a:at(a),b:at(b)})),home:L-250}})();
export const planTour=()=>{tours=[];for(const o of SH)Object.assign(o,{ph:'dock',s:0,t:0,v:0});idle=0;const{cv}=tourOf(2);/* nothing tall may grow in its way */for(let i=0;i<=150;i++){const p=cv.getPointAt(i/150);if(p.y<85&&hypot(p.x-HARB.x,p.z-HARB.z)>170)TAKEN.push([p.x,p.z,24])}};
let idle=0,near=null;const v=V(),w=V();
const bay=o=>o.ph==='turn'||o.ph==='back'||o.ph==='go'&&(o.s<190||o.s>tourOf(o.k).home);
export const moveShips=dt=>{const time=ST.time,mine=P.ride?.sub;near=null;
 /* the middle ship leaves by itself, when the bay is empty and nobody stands beside it */
 idle+=dt;if(idle>22&&SH[2].ph==='dock'&&!mine&&!SH.some(o=>o.ph!=='dock')&&!(ST.mode==='play'&&hypot(P.x-SH[2].x,P.z-SH[2].z)<60)){SH[2].ph='go';SH[2].s=0}
 for(const o of SH){const busy=SH.some(q=>q!==o&&bay(q));
  if(o.ph==='wait'){o.t+=dt;if(o.t>1.6&&!busy){o.ph='go';o.s=0}}
  if(o.ph==='go'){const R=tourOf(o.k),L=R.L;/* only one ship at a time may move in the bay */const hold=o.s>R.home-6&&o.s<R.home&&(busy||o!==mine&&SH.some(q=>q.ph==='wait'));const want=hold?0:min(PACE,1.5+o.s*.2,1.4+(L-o.s)*.15);o.v+=(want-o.v)*min(1,dt*1.6);o.s=min(L,o.s+o.v*dt);
   R.cv.getPointAt(o.s/L,v);R.cv.getTangentAt(o.s/L,w);const a=atan2(w.x,w.z),d=tn(a-o.a)/max(dt,.004);o.a=o.s<8?look(o.b):a;o.p=-Math.asin(max(-1,min(1,w.y)))*.85;o.r+=(max(-.34,min(.34,-d*1.1))*(o.v>10?1:0)-o.r)*min(1,dt*.9);o.x=v.x;o.y=v.y+.2*sin(time*.6);o.z=v.z;if(L-o.s<.5){o.ph='turn';o.t=0;o.a0=a}}
  else if(o.ph==='turn'){o.t+=dt;const k=ss(0,1,o.t/TURN);o.a=o.a0+tn(look(o.b)-o.a0)*k;o.p*=1-min(1,dt*2);o.r*=1-min(1,dt*2);o.v=.6;if(o.t>=TURN){o.ph='back';o.t=0;o.x0=o.x;o.z0=o.z}}
  else if(o.ph==='back'){o.t+=dt;const k=ss(0,1,min(1,o.t/INN)),q=spot(o.b,DOCK);o.x=mix(o.x0,q.x,k);o.z=mix(o.z0,q.z,k);o.y=Y0;o.a=look(o.b);o.v=-2;if(o.t>=INN){o.ph='dock';o.t=0;o.v=0;idle=0;if(mine===o)ST.onShip?.('home')}}
  if(o.ph==='dock'||o.ph==='wait'){spot(o.b,DOCK,o);o.y=Y0+.16*sin(time*.6+o.k*2);o.a=look(o.b);o.p=.008*sin(time*.5+o.k);o.r=.014*sin(time*.43+o.k*1.7);o.v=0;
   /* near enough to go on board? */if(o.ph==='dock'&&ST.mode==='play'&&!P.ride&&!P.sit){const dx=P.x-o.x,dz=P.z-o.z,u=dx*cos(o.a)-dz*sin(o.a),l=dx*sin(o.a)+dz*cos(o.a),d=hypot(max(0,abs(u)-6),max(0,abs(l)-22),max(0,abs(P.y+1-o.y)-6));if(d<14&&(!near||d<near.d))near={o,d}}}
  const S=sin(o.a),C=cos(o.a);o.pts.forEach((q,i)=>{const f=(1-i)*17;q.x=o.x+S*f;q.y=o.y-Math.sin(o.p)*f;q.z=o.z+C*f;q.a=o.a})}
 const r=P.ride;if(r?.sub){const o=r.sub;r.t+=dt;/* over the bridge to the hatch, and in */const e=ss(0,.9,r.t),S=sin(o.a),C=cos(o.a),hx=o.x+C*5*r.sd,hz=o.z-S*5*r.sd;P.x=mix(r.x,hx,e);P.y=mix(r.y,o.y+2.4,e);P.z=mix(r.z,hz,e);P.hide=r.t>.8;P.v=r.t<.8?3:0;P.a+=tn(atan2(o.x-r.x,o.z-r.z)-P.a)*min(1,dt*10);P.vy=0;P.gr=true;P.swim=false;P.airT=0;
  /* the journey is over: he steps out on the pier */if(o.ph==='dock'&&r.t>20){if(o.t<1.2)o.t+=dt;else leaveShip()}}
};
const board=()=>{const o=near?.o;if(!o)return;near=null;const S=sin(o.a),C=cos(o.a);P.ride={sub:o,t:0,x:P.x,y:P.y,z:P.z,sd:(P.x-o.x)*C-(P.z-o.z)*S>0?1:-1};P.turn=P.roll=P.edge=P.act=P.sit=null;P.gl=false;o.ph='wait';o.t=0;SHOT.n=SHOT.t=0;ST.onShip?.('in')};
export const leaveShip=()=>{const r=P.ride;if(!r?.sub)return false;const o=r.sub,S=sin(o.a),C=cos(o.a);P.ride=null;P.act=null;P.hide=false;P.vy=0;P.gl=false;
 if(o.ph==='dock'||o.ph==='wait'){/* on the pier, beside the arch */o.ph='dock';o.t=0;idle=0;const e=o.k>2?-1:1;P.x=o.x+C*e*15+S*11;P.z=o.z-S*e*15+C*11;P.y=HARB.y+.1;P.gr=true;P.v=0;P.a=atan2(o.x-P.x,o.z-P.z);ST.yaw=P.a+PI}
 else{P.x=o.x+C*11*r.sd;P.z=o.z-S*11*r.sd;P.y=o.y+4;P.v=4;P.gr=false;P.a=o.a;ST.yaw=o.a+PI}ST.pitch=.12;ST.onShip?.('out');return true};
export const shipOffer=()=>{const r=P.ride;if(r?.sub)return r.t>2.5?{text:'Leave the submarine',go:leaveShip}:null;return near&&!P.ride?{text:'Enter the submarine',go:board}:null};
const sight=o=>o.ph==='go'?tourOf(o.k).S.find(q=>o.s>q.a&&o.s<q.b):null;
export const shipName=()=>{const o=P.ride?.sub;if(!o)return null;const q=sight(o);return q?q.n:o.ph==='go'?o.s>tourOf(o.k).home?'Coming home to the harbour':'Tour of the kingdom':o.ph==='wait'?'Leaving the harbour':'Leviathan Harbour'};
/* the shots between the sights: how long, from where (0 from behind), how high, how far, which end of the ship */
const SHOT={n:0,t:0},SHOTS=[[9,[.7,.20,62,1],[.35,.30,74,1]],[9,[2.6,.06,58,.4],[2.2,.16,66,.8]],[9,[-.4,.42,76,1],[-.9,.24,64,1.2]],[8,[1.5,.08,60,1],[1.8,.22,72,1]]];
export const shipScene=dt=>{const o=P.ride?.sub;if(!o||P.ride.t<.8)return null;const F=SHOT;F.t+=dt;if(F.t>SHOTS[F.n%4][0]){F.n++;F.t=0}const q=sight(o);
 return{key:o,cut:true,x:o.pts,lift:1.5,dist:66,near:34,soft:q?.55:.9,look:head=>{if(o.ph!=='go'||o.s<150||o.s>tourOf(o.k).L-150)/* between the piers: from the open side of the bay */return[-PI/2+(o.k>2?-.5:.5),.42,60,.6];if(q){/* the sight stands behind the ship */const dx=o.x-q.x,dz=o.z-q.z,l=hypot(dx,dz);return[atan2(dx,dz)+.22,max(.06,min(.95,atan2(o.y-q.y,l)*.9+.05)),62,1]}const[S,A,B]=SHOTS[F.n%4],e=ss(0,1,min(1,F.t/S)),m=i=>mix(A[i],B[i],e);return[head+PI+m(0),m(1),m(2),m(3)]}}};
