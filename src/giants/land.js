/* The Ruined City of the Giants: the shape of the valley.
   South to north: portal cliff, bridge over the gorge, Endless Gate, gate court, drowned street, the lake with the fallen king, throne hall.
   The great wall stands on an ellipse round all of it and a gorge runs round the wall. Beyond lies the outer city, inside a second wall, and mountains close the view */
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from '../world/palette.js';

export const RING={x:0,z:-300,rx:740,rz:830,h:236,t:58};                       /* the great wall: middle, half axes, height, thickness */
export const GATE={z:530,y:24,gap:19,door:52,h:196},COURT=24,SHELF=12,HALL=44;  /* gate line and the levels: gate court, land outside, throne hall */
export const BRIDGE={z0:632,z1:806,y:12,w:17},/* where one arrives: high up in the breach of the second wall */PORTAL={x:0,z:2866,y:500,ry:PI},/* the ruined gateway before the bridge */OLDGATE={x:0,z:866,y:12};
export const PIT={x:430,z:-70,r:58,deep:-128},LAKE={x:0,z:-292,rx:232,rz:186},STREET={hw:62,z0:326,z1:-140};
export const SLEEPER={x:-520,z:-330},TARN={x:-368,z:-716,r:46};
/* point and outward direction on the wall at angle a (0 = south, where the gate is) */
export const ring=(a,o=0)=>{const x=sin(a)*RING.rx,z=cos(a)*RING.rz,l=hypot(x/RING.rx**2,z/RING.rz**2),nx=x/RING.rx**2/l,nz=z/RING.rz**2/l;return{x:RING.x+x+nx*o,z:RING.z+z+nz*o,nx,nz,ry:atan2(nx,nz)}};
/* how far outside the wall line a place is, in metres. Negative inside */
export const out=(x,z)=>{const dx=x-RING.x,dz=z-RING.z,e=hypot(dx/RING.rx,dz/RING.rz);if(e<.05)return -700;const l=hypot(dx/RING.rx**2,dz/RING.rz**2);return(e*e-1)/(2*l)*(e<1?1:2/(e+1)*1)};

/* the quay beside the drowned street: how high, how wide, and the stairs from it to the upper town */
export const QUAY=3,QW=14,PASS=[160,-52],PASSL=46;
const n2=(x,z)=>sin(x*.021+1.3)*cos(z*.019+.4)+.5*sin(x*.053+z*.037)+.3*sin(z*.083-x*.047);
const ridge=(x,z)=>{let v=0,a=1,f=.0042;for(let i=0;i<4;i++){const q=sin(x*f+i*1.7+1.3*sin(z*f*.8+i))*cos(z*f*1.1+i*2.3+1.1*sin(x*f*.7));v+=a*(1-abs(q)*1.6);a*=.5;f*=2.07}return v/1.9};
/* outside the wall */
const outer=(x,z,d)=>{const south=1-ss(150,240,abs(x)),front=z>300?south:0,D=away(x,z);let h=SHELF+n2(x,z)*1.4*ss(26,60,abs(x))-6*ss(60,100,d)*(1-front);
 /* stairs lead from the gate down to the forecourt */
 if(z>500&&abs(x)<90)h=mix(h,mix(COURT,h,min(1,max(0,(z-562)/24))),1-ss(66,80,abs(x)));
 if(D<RIM+4){const w=stream(x,z,D);if(w.k<0)h=mix(min(h,.2),h,ss(8,19,w.l))}
 return landing(x,z,D<RIM?h:gorge(x,z,D,h,plain(x,z,D)))};
/* the three high bridges over the wide gorge: angle, heights of both ends. The ground is level where they begin and end */
export const HIGH=[[PI,12.2,20.4],[-1.62,12.2,16],[1.24,12.2,16]];
let HB=null;const landing=(x,z,y)=>{HB??=HIGH.map(([a,y0,y1])=>{const p=ring(a,RIM-3),q=ring(a,RIM+WIDE+4),L=hypot(q.x-p.x,q.z-p.z);return{x:p.x,z:p.z,ux:(q.x-p.x)/L,uz:(q.z-p.z)/L,L,y0,y1}});
 for(const b of HB){const dx=x-b.x,dz=z-b.z,s=abs(dx*b.uz-dz*b.ux);if(s>66)continue;const t=dx*b.ux+dz*b.uz;if(t<-80||t>b.L+150)continue;const k=1-ss(22,66,s);
  if(t<0)y=mix(y,b.y0,k*ss(-80,-26,t));else if(t>b.L)y=mix(y,b.y1,k*(1-ss(40,150,t-b.L)));else if(s<26){const d=mix(b.y0,b.y1,t/b.L)-.3;y=(t<16||t>b.L-16)&&s<22?d:min(y,d)}}
 return y};

/* ---------------- the outer city ----------------
   A second wall, more than twice as high, stands on a far wider ellipse. Between the two lie the gorge with its own city,
   the outer town, the road of the seated kings in the south and the great tower in the north */
export const OUTER={x:0,z:-250,rx:2450,rz:3080,h:600,t:110},TOWER={x:0,z:-2250,r:230,y:20,h:2000,yard:430,moat:540};
export const KINGS=Array.from({length:12},(_,i)=>({x:i%2?237:-237,z:1068+(i>>1)*246,side:i%2?1:-1,i})),ROAD={hw:26,z0:806,z1:2740,y:12};
export const LEDGE={y:500,z:2830,hw:76};
/* true distance outside an ellipse, in metres. Negative inside */
const ell=(x,z,cz,rx,rz)=>{const dz=z-cz,e=hypot(x/rx,dz/rz);if(e<.05)return -rx;return(e-1)*e/hypot(x/rx**2,dz/rz**2)};
export const away=(x,z)=>ell(x,z,RING.z,RING.rx,RING.rz),beyond=(x,z)=>ell(x,z,OUTER.z,OUTER.rx,OUTER.rz);
export const oring=(a,o=0)=>{const x=sin(a)*OUTER.rx,z=cos(a)*OUTER.rz,l=hypot(x/OUTER.rx**2,z/OUTER.rz**2),nx=x/OUTER.rx**2/l,nz=z/OUTER.rz**2/l;return{x:OUTER.x+x+nx*o,z:OUTER.z+z+nz*o,nx,nz,ry:atan2(nx,nz)}};
/* the gorge in steps, seen from the old wall outwards: cliff from u0 to u1, and the level it leads to. The last one ends at the outer town */
export const RIM=112,DEEP=-984,RIVER=-989.4,WIDE=430;
const CLIFFS=[[0,10,-140],[56,68,-380],[112,124,-660],[164,176,DEEP],[196,206,-997],[232,242,DEEP],[262,274,-600],[312,324,-330],[364,376,-110],[420,430,null]];
/* before the gate the gorge is narrow, so that one bridge can cross it */
export const narrow=(x,z)=>z>300?mix(1,.37,1-ss(150,420,abs(x))):1;
/* how far across the gorge a place is, 0 at the old side and WIDE at the new one */
export const across=(x,z,D=away(x,z))=>(D+(5*sin(x*.031+z*.02)+3*sin(x*.09-z*.07))*(z>300?ss(12,46,abs(x)):1)*straight(x,z,D)-RIM)/narrow(x,z);
/* bridges between the streets of the gorge: angle, from and to across, their heights, whether its middle has fallen, half width */
export const SPANS=[[PI,-3,434,12.2,20.4,0,17],[-1.62,-3,434,12.2,16,1,15],[1.24,-3,434,12.2,16,.6,15],[.93,54,380,-140,-110,1,13],[1.98,54,380,-140,-110,0,13],[-1.12,54,380,-140,-110,0,13],[-2.36,54,380,-140,-110,1,13],[2.72,54,380,-140,-110,.7,13],[1.42,110,328,-380,-330,0,12],[-.74,110,328,-380,-330,1,12],[-1.96,110,328,-380,-330,.8,12],[2.48,110,328,-380,-330,1,12],[.84,162,278,-660,-600,1,11],[-1.4,162,278,-660,-600,0,11],[2.05,162,278,-660,-600,1,11],[-2.7,162,278,-660,-600,0,11]];
/* where the canals of the new city fall into the gorge, and where water comes from under the old wall */
export const NEWF=[.72,1.5,2.36,-.83,-1.84,-2.56],OLDF=[2.9,-2.86,-2.16,-1.79,-1.27,-.95];
let LINES=null;const lines=()=>LINES??=[...NEWF.map(a=>[a,1]),...OLDF.map(a=>[a,-1]),...SPANS.map(s=>[s[0],0])].map(([a,k])=>{const p=ring(a);return{x:p.x,z:p.z,nx:p.nx,nz:p.nz,k}});
/* the edges of the streets waver, but run straight where a bridge or a fall meets them */
const straight=(x,z,D)=>{if(D<RIM-30||D>RIM+WIDE+30)return 1;let m=99;for(const l of lines()){const dx=x-l.x,dz=z-l.z;if(dx*l.nx+dz*l.nz>0)m=min(m,abs(dx*l.nz-dz*l.nx))}return ss(30,64,m)};
/* the stream one is near: which side it falls from, and how far off its middle */
const NO={k:0,l:999};export const stream=(x,z,D)=>{if(D<20||D>RIM+WIDE+20)return NO;let b=null,m=40;for(const l of lines()){if(!l.k)continue;const dx=x-l.x,dz=z-l.z;if(dx*l.nx+dz*l.nz<0)continue;const q=abs(dx*l.nz-dz*l.nx);if(q<m){m=q;b=l}}return b?{k:b.k,l:m}:NO};
/* how the water comes down: lips, feet and levels. From u down to v; y0 and y1 are water levels */
export const SRC=4,WET=1.2,STEPS_NEW=[[431,415,4,-110-WET],[377,358,-110-WET,-330-WET],[325,305,-330-WET,-600-WET],[275,257,-600-WET,-989.4]],STEPS_OLD=[[-1,16,SRC,-140-WET],[55,74,-140-WET,-380-WET],[111,131,-380-WET,-660-WET],[163,179,-660-WET,-989.4]];
/* a place in the gorge: angle, how far across. Exactly on the wavering edge of the streets */
export const spot=(a,u)=>{const b=ring(a,300),k=narrow(b.x,b.z);let o=RIM+u*k,p=ring(a,o);for(let i=0;i<4;i++){o-=(across(p.x,p.z)-u)*k;p=ring(a,o)}return p};
const angle=(x,z)=>atan2((x-RING.x)/RING.rx,(z-RING.z)/RING.rz);
/* stairs along the cliffs: inner edge across, from angle, down from and to. They fall about 5 steps in 9 */
const flight=(u,a0,dir,y0,y1)=>({u,a0,dir,y0,y1,a1:a0+dir*(y0-y1)/.56/(785+RIM+u)});
export const FLIGHTS=[flight(10,.56,1,12,-140),flight(68,.97,1,-140,-380),flight(124,1.5,1,-380,-660),flight(176,2.12,1,-660,DEEP),flight(403,-.56,-1,20,-110),flight(347,-.95,-1,-110,-330),flight(295,-1.32,-1,-330,-600),flight(245,-1.92,-1,-600,DEEP)];
export const FW=17;
const gorge=(x,z,D,h,far)=>{const u=across(x,z,D);if(u<=0)return h;if(u>=WIDE)return far;let y=h;for(const[a,b,l]of CLIFFS){if(u<=a)break;const t=l??far;y=u>=b?t:mix(y,t,ss(a,b,u))}
 /* the beds in which the water crosses the streets, and the coves where it reaches the river */
 const w=stream(x,z,D);if(w.k>0){if(u>262)y-=4.2*(1-ss(15,23,w.l))*(1-ss(420,428,u));else if(u>226)y=mix(y,min(y,-993.5),1-ss(20,30,w.l));if(u>258&&u<266)y=mix(y,min(y,-993.5),(1-ss(20,30,w.l))*(1-ss(262,266,u)))}
 else if(w.k<0){if(u<176)y-=4.2*(1-ss(8,15,w.l))*ss(-2,3,u);if(u>170&&u<214)y=mix(y,min(y,-993.5),(1-ss(13,22,w.l))*ss(172,176,u))}
 const a=angle(x,z);for(const f of FLIGHTS){const in0=f.u<200;if(u<f.u-(in0?14:4)||u>f.u+FW+(in0?2:14))continue;const t=(a-f.a0)/(f.a1-f.a0);if(t<=-.02||t>=1.02)continue;
  /* on the side of the rock the stair is filled up to the cliff, on the open side it drops */
  const q=mix(f.y0===20?far:f.y0,f.y1,min(1,max(0,t))),wall=in0?u<f.u:u>f.u+FW;if(wall)y=max(y,q);else y=mix(y,q,in0?1-ss(f.u+FW,f.u+FW+2,u):ss(f.u-4,f.u,u))}
 return y};
/* canals bring water from under the great wall to the gorge: straight ones, one that rings the city, and a moat about the tower */
export const CANAL=4,CW=22,SPOKES=NEWF.map(a=>{const p=ring(a,RIM+WIDE+6),q=oring(atan2(p.x/OUTER.rx,(p.z-OUTER.z)/OUTER.rz),-40);return{a,x0:p.x,z0:p.z,x1:q.x,z1:q.z}});
const seg=(x,z,s)=>{const vx=s.x1-s.x0,vz=s.z1-s.z0,q=min(1,max(0,((x-s.x0)*vx+(z-s.z0)*vz)/(vx*vx+vz*vz)));return hypot(x-s.x0-vx*q,z-s.z0-vz*q)};
export const canal=(x,z)=>{const t=hypot(x-TOWER.x,z-TOWER.z);let m=abs(t-TOWER.moat);if(t<TOWER.moat+60){/* a dam carries the road over the moat on both sides */m+=60*(1-ss(34,60,abs(x)));if(t<TOWER.moat)return m}for(const s of SPOKES)m=min(m,seg(x,z,s));
 const r=abs(ell(x,z,-275,1800,2100))+(z>0?60*(1-ss(390,470,abs(x))):0);return min(m,r)};
/* the town's own measure: 0 at the gorge, 1 at the great wall */
export const ROWS=11;const E0=[RING.rx+RIM+WIDE+26,RING.rz+RIM+WIDE+26,RING.z],E1=[OUTER.rx-150,OUTER.rz-150,OUTER.z];
export const oval=(t,a)=>[sin(a)*mix(E0[0],E1[0],t),mix(E0[2],E1[2],t)+cos(a)*mix(E0[1],E1[1],t)];
export const depth=(x,z)=>{let t=.5;for(let i=0;i<4;i++){const r=mix(E0[0],E1[0],t);t+=(hypot(x/r,(z-mix(E0[2],E1[2],t))/mix(E0[1],E1[1],t))-1)*r/(E1[0]-E0[0])*.9}return t};
/* two hills with old temples on them: x, z, radius of the flat top, height */
export const HILLS=[[-1540,-400,112,104],[1455,-860,104,84],[-690,1115,84,50],[1745,1120,86,58]];
/* the wide roads of the outer town, as angles */
export const AVENUES=[.36,1.1,1.93,2.74,-.42,-1.34,-2.2,-2.86];
const plain=(x,z,D)=>{const ax=abs(x);let h=18+7*sin(x*.0021+1)*cos(z*.0019)+4*sin(x*.0063+z*.0041)+n2(x,z)*.8;
 for(const[a,b,r,y]of HILLS){const q=hypot(x-a,z-b);if(q<r+230)h=mix(h+y,h,ss(r,r+230,q+14*sin(atan2(x-a,z-b)*5)))}
 /* rock shoulders at both sides of the place before the bridge, then the level bed of the road of kings */
 if(z>780&&ax<440){h=mix(ROAD.y,h,ss(340,430,ax));h+=ss(62,130,ax+6*sin(z*.1))*(1-ss(150,290,ax))*(1-ss(890,975,z))*(66+24*sin(z*.06+x*.03))+n2(x,z)*.7*ss(30,60,ax)}
 const t=hypot(x-TOWER.x,z-TOWER.z);if(t<TOWER.yard+190)h=mix(TOWER.y,h,ss(TOWER.moat+20,TOWER.moat+70,t));
 const c=canal(x,z);/* the banks stay above the water */if(c<150)h=mix(max(h,12),h,ss(90,150,c));if(c<60)h=mix(-4,h,ss(CW-6,58,c)*.86+.14*ss(CW-6,CW,c));
 /* outside the great wall the mountains begin */
 const o=beyond(x,z);if(o>90)h=mix(h,60+ss(90,2600,o)*1500*(.30+.70*max(0,ridge(x*.42,z*.42)))+60*sin(x*.004+z*.003),ss(90,420,o));
 return h};

/* streets of the upper town, already worn into the ground: x0,z0,x1,z1,half width */
export const STREETS=[[0,506,0,392,17],[-86,430,86,430,12],[-86,430,-196,330,8],[86,430,196,330,8],[-196,330,-236,120,7],[196,330,238,120,7],[-236,120,-300,-60,7],[238,120,318,-30,7],[-300,-60,-330,-250,7],[318,-30,368,-70,7],[318,-30,330,-300,7],[-330,-250,-450,-330,7],[-330,-250,-300,-500,7],[330,-300,296,-520,7],[-300,-500,-150,-600,8],[296,-520,150,-600,8],[-300,-500,-350,-640,6],[296,-520,390,-640,6],[-196,330,-330,310,6],[196,330,350,300,6],[-300,-60,-400,-20,6],[330,-300,430,-330,6],
 [0,-560,0,-984,34],[-150,-600,150,-600,12],[0,560,0,700,17],[-90,600,90,600,14],[0,790,0,900,12]];
export const DISCS=[[0,440,44],[-450,-330,26],[430,-330,30],[390,-664,40],[-350,-660,22],[0,866,26],[-400,-20,36],[350,300,30],[-330,310,26]];
const segD=(x,z,a)=>{const vx=a[2]-a[0],vz=a[3]-a[1],q=min(1,max(0,((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz||1)));return hypot(x-a[0]-vx*q,z-a[1]-vz*q)-a[4]};
/* outside the gorge: the road of kings, ring streets between the rows of houses, avenues, and the yard of the tower */
const opaved=(x,z)=>{let m=z>780&&z<2920?abs(x)-ROAD.hw:99;m=min(m,hypot(x-TOWER.x,z-TOWER.z)-TOWER.yard);if(abs(x)<30&&z<-1600&&z>TOWER.z)m=min(m,abs(x)-20);
 const t=depth(x,z);if(t>-.02&&t<1.02&&!(z>800&&abs(x)<330)){const q=t*ROWS,r=mix(E0[0],E1[0],t),a=atan2(x/r,(z-mix(E0[2],E1[2],t))/mix(E0[1],E1[1],t));m=min(m,abs(q-Math.round(q))*(E1[0]-E0[0])/ROWS*1.05-8);for(const v of AVENUES)m=min(m,abs(atan2(sin(a-v),cos(a-v)))*r-11)}
 return m};
/* below: the terraces of the gorge are streets from wall to wall, with a kerb of rock at the edge */
const TERR=[[10,54],[68,110],[124,162],[176,194],[244,262],[276,312],[326,364],[378,420]];
export const paved=(x,z)=>{const D=away(x,z);if(D>30&&D<RIM+4){const w=stream(x,z,D);if(w.k<0&&w.l<20)return 9}if(D>RIM-4){const u=across(x,z,D);if(u>-6&&u<WIDE){let m=9;for(const[a,b]of TERR)m=min(m,max(a-u,u-b));const w=stream(x,z,D);if(w.k)m=max(m,(w.k>0?25:17)-w.l);return m+1.5*sin(x*.23+z*.11)*sin(z*.19)}if(u>=WIDE)return opaved(x,z)+1.5*sin(x*.23+z*.11)*sin(z*.19)}
 let m=99;for(const s of STREETS)m=min(m,segD(x,z,s));for(const c of DISCS)m=min(m,hypot(x-c[0],z-c[1])-c[2]);return m+1.5*sin(x*.23+z*.11)*sin(z*.19)};
/* level places under great buildings: x, z, radius, soft edge, height */
export const PADS=[[-400,-20,82,26,34],[PIT.x,PIT.z,PIT.r+34,24,30],[SLEEPER.x,SLEEPER.z,92,40,34],[430,-330,70,26,32],[390,-672,92,30,38],[TARN.x,TARN.z,64,30,36],[350,300,64,24,30],[-330,310,70,24,30]];
function inner(x,z){const ax=abs(x),n=n2(x,z);
 let h=28+n*3.2*ss(70,150,ax)+(x<0?4:0)*ss(-20,-120,z)+ss(420,640,ax)*(10+6*n);
 /* the ground in front of the gate and the terrace of the throne hall */
 h=mix(h,COURT,ss(318,344,z)*(1-ss(120,190,ax)));h=mix(h,HALL,(1-ss(-586,-536,z))*(1-ss(146,190,ax)));
 for(const[px,pz,r,e,y]of PADS){const q=hypot(x-px,z-pz);if(q<r+e)h=mix(y,h,ss(r,r+e,q))}
 /* the drowned street: water, a quay at its foot, and behind the ruined houses a steep rise to the upper town */
 const inS=z>STREET.z1+14&&z<370,dx=ax-STREET.hw;
 if(inS){const rise=z<330?QUAY:mix(QUAY,COURT,min(1,(z-330)/36));
  if(z<=STREET.z0+2&&dx<0)h=-9;
  else if(dx<QW+2)h=rise;else{let t=ss(QW+3,QW+13,dx);for(const p of PASS){const e=abs(z-p);if(e<13)t=mix(min(1,max(0,(dx-QW)/PASSL)),t,ss(8,13,e))}h=mix(rise,h,z>330?ss(QW,QW+44,dx):t)}}
 /* the lake, with banks one can climb */
 if(z<STREET.z1+40){const wob=5*sin(z*.045)+3*sin(z*.11+x*.02),d=(hypot(x/LAKE.rx,(z-LAKE.z)/LAKE.rz)-1)*mix(LAKE.rx,LAKE.rz,.5)+wob;
  if(d<44){const b=d<0?-1.6-5.4*ss(0,-60,d):mix(-1.6,h,ss(0,44,d));h=inS?min(h,mix(b,h,ss(STREET.z1+14,STREET.z1+40,z))):b}
  /* the great stair to the throne hall */
  if(z<-470&&z>-566){const k=1-ss(48,54,ax);if(k>0)h=mix(h,min(HALL,max(-1.6,(-484-z)*.61)),k)}}
 const p=hypot(x-PIT.x,z-PIT.z);if(p<PIT.r+2)h=mix(PIT.deep,h,ss(PIT.r-5,PIT.r-1,p));
 const t=hypot(x-TARN.x,z-TARN.z);if(t<TARN.r)h=min(h,mix(27.6,h,ss(TARN.r-12,TARN.r,t)));
 return h}
export function raw(x,z){const d=out(x,z);if(d>=26)return outer(x,z,d);const i=inner(x,z);if(d<=-30)return i;
 /* under the wall itself, and through the gate */
 return mix(i,SHELF,ss(-30,26,d)*(1-(1-ss(40,60,abs(x)))*(z>300?1:0)))}

/* the grids that are both drawn and walked on: a fine one for the old city and the gorge, a wider one for all the rest */
export const GR={x:-1344,z:-1720,s:4,nx:673,nz:721},GW={x:-2640,z:-3448,s:8,nx:661,nz:859};for(const g of[GR,GW])g.h=new Float32Array(g.nx*g.nz);
export const inGR=(x,z)=>x>=GR.x&&z>=GR.z&&x<=-GR.x&&z<=GR.z+(GR.nz-1)*GR.s;
export const fillLand=(j0,j1)=>{for(let j=j0;j<min(j1,GR.nz);j++)for(let i=0;i<GR.nx;i++)GR.h[j*GR.nx+i]=raw(GR.x+i*GR.s,GR.z+j*GR.s)};
export const fillWide=(j0,j1)=>{for(let j=j0;j<min(j1,GW.nz);j++)for(let i=0;i<GW.nx;i++){const x=GW.x+i*GW.s,z=GW.z+j*GW.s;GW.h[j*GW.nx+i]=inGR(x,z)?GR.h[(z-GR.z)/GR.s*GR.nx+(x-GR.x)/GR.s]:raw(x,z)}
 /* along the seam both have the same shape */
 if(j1>=GW.nz){const{nx,nz,h}=GR;for(let i=1;i<nx;i+=2)for(const j of[0,nz-1])h[j*nx+i]=(h[j*nx+i-1]+h[j*nx+i+1])/2;for(let j=1;j<nz;j+=2)for(const i of[0,nx-1])h[j*nx+i]=(h[(j-1)*nx+i]+h[(j+1)*nx+i])/2}};
const read=(g,x,z)=>{const u=(x-g.x)/g.s,v=(z-g.z)/g.s,i=Math.floor(u),j=Math.floor(v);if(!(i>=0&&j>=0&&i<g.nx-1&&j<g.nz-1))return null;const a=u-i,b=v-j,k=j*g.nx+i,h=g.h,p=h[k],q=h[k+1],r=h[k+g.nx];return a+b<1?p+(q-p)*a+(r-p)*b:h[k+g.nx+1]+(r-h[k+g.nx+1])*(1-a)+(q-h[k+g.nx+1])*(1-b)};
export const H=(x,z)=>read(GR,x,z)??read(GW,x,z)??16;
/* still water fills the street, the lake and the tarn */
export const TARNY=33.4;
/* basins under small falls: x, z, radius, height of the water. Filled while they are built */
export const POOLS=[];
export const WATER=(x,z)=>{for(const p of POOLS)if(abs(x-p[0])<p[2]&&hypot(x-p[0],z-p[1])<p[2])return p[3];if(hypot(x-TARN.x,z-TARN.z)<TARN.r-1)return TARNY;if(hypot(x-PIT.x,z-PIT.z)<PIT.r-6)return PIT.deep+2.4;const D=away(x,z);if(D>36&&D<RIM+WIDE+16){const u=D>RIM-8?across(x,z,D):-20;if(u>194&&u<244)return RIVER;const w=stream(x,z,D);if(w.k>0&&w.l<32){for(const[a,b,,y]of STEPS_NEW)if(u<b+9&&u>(y===RIVER?240:b>400?376:b>340?324:274))return y;if(u>WIDE)return CANAL}
 if(w.k<0&&w.l<22){if(u<0)return SRC;for(const[a,b,,y]of STEPS_OLD)if(u>b-9&&u<(y===RIVER?198:b<20?56:b<80?112:164))return y}if(u<=WIDE)return -999}
 if(D>RIM)return canal(x,z)<62&&beyond(x,z)<0?CANAL:-999;return z<STREET.z0+3&&z>-556&&abs(x)<LAKE.rx+20&&(abs(x)<STREET.hw+3||hypot(x/(LAKE.rx+16),(z-LAKE.z)/(LAKE.rz+16))<1)?0:-999};
