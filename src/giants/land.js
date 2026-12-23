/* The Ruined City of the Giants: the shape of the valley.
   South to north: portal cliff, bridge over the gorge, Endless Gate, gate court, drowned street, the lake with the fallen king, throne hall.
   The great wall stands on an ellipse round all of it, a gorge runs round the wall, and mountains close the view */
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from '../world/palette.js';

export const RING={x:0,z:-300,rx:740,rz:830,h:236,t:58};                       /* the great wall: middle, half axes, height, thickness */
export const GATE={z:530,y:24,gap:19,door:52,h:196},COURT=24,SHELF=12,HALL=44;  /* gate line and the levels: gate court, land outside, throne hall */
export const BRIDGE={z0:632,z1:806,y:12,w:17},PORTAL={x:0,z:866,y:12,ry:PI};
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
const outer=(x,z,d)=>{const south=1-ss(150,240,abs(x)),front=z>300?south:0;let h=SHELF+n2(x,z)*1.4*ss(26,60,abs(x))-6*ss(60,100,d)*(1-front);
 /* stairs lead from the gate down to the forecourt */
 if(z>500&&abs(x)<90)h=mix(h,mix(COURT,h,min(1,max(0,(z-562)/24))),1-ss(66,80,abs(x)));
 const e=d+10*sin(x*.031+z*.02)+5*sin(x*.09-z*.07);h=mix(h,-150,ss(98,122,e));
 /* the far side of the gorge. Before the gate it comes nearer, so that the bridge ends on it */
 const near=mix(250,194,front),far=ss(near,near+mix(50,10,front),mix(e,d+(e-d)*ss(12,46,abs(x)),front));
 let m=40+ss(250,900,d)*430*(.35+.65*max(0,ridge(x,z)))+90*ss(262,330,e)*(.5+.5*sin(x*.013+z*.017));if(front>0)m=mix(m,SHELF+n2(x,z)*.9*ss(22,60,abs(x))+ss(62,130,abs(x)+6*sin(z*.1))*(70+26*sin(z*.06+x*.03))+ss(398,440,d+8*sin(x*.07))*(120+30*sin(x*.05)),front);
 return mix(h,m,far)};

/* streets of the upper town, already worn into the ground: x0,z0,x1,z1,half width */
export const STREETS=[[0,506,0,392,17],[-86,430,86,430,12],[-86,430,-196,330,8],[86,430,196,330,8],[-196,330,-236,120,7],[196,330,238,120,7],[-236,120,-300,-60,7],[238,120,318,-30,7],[-300,-60,-330,-250,7],[318,-30,368,-70,7],[318,-30,330,-300,7],[-330,-250,-450,-330,7],[-330,-250,-300,-500,7],[330,-300,296,-520,7],[-300,-500,-150,-600,8],[296,-520,150,-600,8],[-300,-500,-350,-640,6],[296,-520,390,-640,6],[-196,330,-330,310,6],[196,330,350,300,6],[-300,-60,-400,-20,6],[330,-300,430,-330,6],
 [0,-560,0,-984,34],[-150,-600,150,-600,12],[0,560,0,700,17],[-90,600,90,600,14],[0,790,0,900,12]];
export const DISCS=[[0,440,44],[-450,-330,26],[430,-330,30],[390,-664,40],[-350,-660,22],[0,866,26],[-400,-20,36],[350,300,30],[-330,310,26]];
const segD=(x,z,a)=>{const vx=a[2]-a[0],vz=a[3]-a[1],q=min(1,max(0,((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz||1)));return hypot(x-a[0]-vx*q,z-a[1]-vz*q)-a[4]};
export const paved=(x,z)=>{let m=99;for(const s of STREETS)m=min(m,segD(x,z,s));for(const c of DISCS)m=min(m,hypot(x-c[0],z-c[1])-c[2]);return m+1.5*sin(x*.23+z*.11)*sin(z*.19)};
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

/* the grid that is both drawn and walked on */
export const GR={x:-920,z:-1240,s:4,nx:461,nz:571};GR.h=new Float32Array(GR.nx*GR.nz);
export const fillLand=(j0,j1)=>{for(let j=j0;j<j1;j++)for(let i=0;i<GR.nx;i++)GR.h[j*GR.nx+i]=raw(GR.x+i*GR.s,GR.z+j*GR.s)};
export const H=(x,z)=>{const u=(x-GR.x)/GR.s,v=(z-GR.z)/GR.s,i=Math.floor(u),j=Math.floor(v);if(!(i>=0&&j>=0&&i<GR.nx-1&&j<GR.nz-1))return -150;const a=u-i,b=v-j,k=j*GR.nx+i,h=GR.h,p=h[k],q=h[k+1],r=h[k+GR.nx];return a+b<1?p+(q-p)*a+(r-p)*b:h[k+GR.nx+1]+(r-h[k+GR.nx+1])*(1-a)+(q-h[k+GR.nx+1])*(1-b)};
/* still water fills the street, the lake and the tarn */
export const TARNY=33.4;
export const WATER=(x,z)=>{if(hypot(x-TARN.x,z-TARN.z)<TARN.r-1)return TARNY;if(hypot(x-PIT.x,z-PIT.z)<PIT.r-6)return PIT.deep+2.4;return z<STREET.z0+3&&z>-556&&abs(x)<LAKE.rx+20&&(abs(x)<STREET.hw+3||hypot(x/(LAKE.rx+16),(z-LAKE.z)/(LAKE.rz+16))<1)?0:-999};
