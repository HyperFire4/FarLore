/* The Flame Kingdom: the shape of the island, its lava rivers and its streets.
   South to north: portal terrace, lower city, lava river, royal plaza, cliff, upper city, palace hill, volcano. */
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from '../world/palette.js';

export const L0=8,L1=12,L2=30,L3=62;                       /* levels: lower city, plaza, upper city, palace */
export const VOL={x:0,z:-905,r:300,rim:36,top:262,lake:246};
export const RZ=x=>-162+8*sin(x*.013),RW=17,RY=1.5;        /* the great lava river: middle line, half width, surface */
const clamp=(v,a,b)=>min(b,max(a,v));

/* red rock pillars around the city: x, z, radius, height */
export const MESAS=[[-385,-60,62,74],[-440,-190,56,110],[-412,-316,76,132],[-395,-430,66,128],[-355,-585,60,96],[438,-175,54,120],[402,-420,64,112],[362,-575,62,104],[-300,58,34,34],[-250,-760,60,70],[262,-752,58,84]];
/* the works built on their own rocks. GATE: the crags of the harbour dragons. TEMPLE: hill with a stair cut into its west side. SPIRE and GIANT: where they stand */
export const GATE={x:60,z:120,top:36},TEMPLE={x:356,z:-62,y:78,x0:250,y0:27.6,x1:331},SPIRE={x:354,z:-306,y:22},GIANT={x:-361,z:-316,y:-13.2,s:13},SUN={x:-294,z:-62,y:27.6},KINGS=[-30,-47,-77,-94,-125];
/* the city wall: line, height of its walk above the ground, towers, runs of 8 m bays [from, how many] and where its stairs arrive, all mirrored left and right */
export const WALL={z:-199,walk:12.5,towers:[64.5,105.5,130.5,171.5,212.5,245.5],runs:[[28,4],[69,4],[135,4],[176,4],[217,3]],stairs:[32,180]};
/* land that reaches out past the round shore: x, z, radius */
const CAPES=[[GATE.x,GATE.z,37],[-GATE.x,GATE.z,37],[GATE.x+6,92,42],[-GATE.x-6,92,42],[TEMPLE.x,TEMPLE.z,78],[300,-62,60],[356,-306,74],[-412,-316,104],[SUN.x,SUN.z,62]];
/* level places under the great buildings: x, z, radius, soft edge, height */
const PADS=[[-150,-258,42,10,L1],[150,-264,46,10,L1],[0,-256,60,10,L1],[-172,-431,30,5,38],[172,-424,44,9,L2],[0,34,40,16,L0],[SPIRE.x,SPIRE.z,32,12,SPIRE.y],[-250,-306,13,5,15.4],[SUN.x,SUN.z,29,12,SUN.y]];

const n2=(x,z)=>sin(x*.031+1.3)*cos(z*.027+.4)+.5*sin(x*.071+z*.049)+.3*sin(z*.11-x*.06);
/* height before rivers are cut */
export function base(x,z){const ax=abs(x),n=n2(x,z);
 let h=L0+(L1-L0)*ss(-178,-186,z)+(L2-L1)*ss(-344.5,-350,z);
 h+=(1-ss(-130,-150,z))*(ss(78,250,ax)*19+n*1.1*ss(70,120,ax));                              /* lower city climbs gently to both sides */
 h+=ss(-207,-226,z)*(1-ss(-340,-352,z))*ss(200,270,ax)*5;
 h+=n*2*ss(215,300,ax);
 if(z<-440){const side=L2+34*ss(-470,-720,z)*(.8+.2*n)+n*3*ss(150,190,ax),pal=L2+(L3-L2)*ss(-483,-489,z);h=mix(side,pal,1-ss(122,142,ax+3*sin(z*.09)))}
 for(const m of MESAS){const dx=x-m[0],dz=z-m[1],q=hypot(dx,dz);if(q>m[2]*1.5)continue;const a=atan2(dz,dx),e=q*(1+.11*sin(a*5+m[0])+.06*sin(a*11+m[1]));h+=m[3]*(.42*(1-ss(m[2]*.86,m[2]*1.02,e))+.33*(1-ss(m[2]*.6,m[2]*.72,e))+.25*(1-ss(m[2]*.34,m[2]*.44,e)))}
 const vr=hypot(x-VOL.x,z-VOL.z);
 if(vr<VOL.r){const a=atan2(z-VOL.z,x-VOL.x),t=1-max(vr,VOL.rim)/VOL.r,rg=1+.09*sin(a*9+2*sin(vr*.02))*ss(0,.25,t)*(1-ss(.7,.88,t));let v=L3-14+(VOL.top+36-L3)*Math.pow(t,1.75)*rg*1.18;v=min(v,VOL.top+5*sin(a*5)+3*sin(a*11));if(vr<VOL.rim)v=mix(VOL.lake-8,v,ss(VOL.rim*.62,VOL.rim,vr));h=max(h,v)}
 if(z>60&&ax>10){const dx=ax-GATE.x,dz=z-GATE.z,a=atan2(dz,dx),e=hypot(dx,dz)*(1+.07*sin(a*5+1)+.04*sin(a*11));h=max(h,mix(7,GATE.top,.45*(1-ss(23,26,e))+.55*(1-ss(18,21.5,e))))}
 if(x>236&&z>-150&&z<30){const T=TEMPLE,dx=x-T.x,dz=z-T.z,a=atan2(dz,dx),e=hypot(dx,dz)*(1+.08*sin(a*5+.4)+.05*sin(a*11+2)),c=ss(8.6,11.5,abs(dz));let v=28+(T.y-28)*(.4*(1-ss(58,65,e))+.34*(1-ss(44,49,e))+.26*(1-ss(30,33.5,e)));if(hypot(dx,dz)<27)v=T.y;v=max(min(h,29),v);const t=clamp((x-T.x0)/(T.x1-T.x0),0,1);h=x<T.x1?mix(T.y0+(T.y-T.y0)*t-.5,v,c):v}
 for(const[px,pz,r,e,y]of PADS){const q=hypot(x-px,z-pz);if(q<r+e)h=mix(y,h,ss(r,r+e,q))}
 return h}
/* the shore: 1 inside, over 1 out at sea */
const shore=(x,z)=>{const a=atan2(z+560,x),e=1+.035*sin(a*7+.6)+.022*sin(a*13+2);let v=hypot(x/470,(z+560)/655)*e;if(v>.8)for(const c of CAPES){const d=hypot(x-c[0],z-c[1])/c[2];if(d<1.3){const b=atan2(z-c[1],x-c[0]);v=min(v,d*(1+.05*sin(b*5+c[0])+.03*sin(b*9)))}}return v};

/* ---- lava rivers: they follow the ground down from the crater. Points: x, z, half width, optional fixed height ---- */
const side=s=>[[s*16,-884,6,VOL.lake],[s*34,-868,6,VOL.lake-2],[s*84,-792,7],[s*160,-706,9],[s*226,-622,10],[s*276,-540,10],[s*294,-460,10],[s*288,-390,10],[s*292,-345,10],[s*288,-300,11],[s*282,-230,11],[s*272,-190,12,RY+1],[s*262,RZ(s*262),12,RY]];
const RAW=[side(-1),side(1),[[-520,RZ(-520),RW+6,-4],[-470,RZ(-470),RW,RY-2],[-430,RZ(-430),RW,RY],[-200,RZ(-200),RW,RY],[0,RZ(0),RW,RY],[200,RZ(200),RW,RY],[430,RZ(430),RW,RY],[470,RZ(470),RW,RY-2],[520,RZ(520),RW+6,-4]],
 [[-98,-331,2.6,L1-1],[-190,-331,2.6,L1-1.1],[-284,-331,3,L1-1.3]],[[98,-331,2.6,L1-1],[190,-331,2.6,L1-1.1],[284,-331,3,L1-1.3]]];
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
export const RIVERS=RAW.map((P,k)=>{const o=[];for(let i=0;i<P.length-1;i++){const p=[P[max(0,i-1)],P[i],P[i+1],P[min(P.length-1,i+2)]],L=hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]),n=Math.ceil(L/4);for(let j=0;j<n+(i===P.length-2?1:0);j++){const t=j/n;let x=cr(p[0][0],p[1][0],p[2][0],p[3][0],t),z=k===2?RZ(x):cr(p[0][1],p[1][1],p[2][1],p[3][1],t);const f=p[1][3]!==undefined&&p[2][3]!==undefined?mix(p[1][3],p[2][3],t):null;o.push({x,z,w:mix(p[1][2],p[2][2],t),y:f})}}
 let y=1e9;for(const q of o){const b=q.y??base(q.x,q.z)-1.4;y=k===2?b:min(y,b);q.y=y}
 /* each piece keeps its own direction and length along the river */
 let s=0;o.forEach((q,i)=>{if(i)s+=hypot(q.x-o[i-1].x,q.z-o[i-1].z);q.s=s;const a=o[max(0,i-1)],b=o[min(o.length-1,i+1)],l=hypot(b.x-a.x,b.z-a.z)||1;q.nx=-(b.z-a.z)/l;q.nz=(b.x-a.x)/l});return o});
/* quick lookup: river points by 16 m cell */
const RC=new Map;for(const r of RIVERS)for(const q of r){const R=q.w+12;for(let i=Math.floor((q.x-R)/16);i<=Math.floor((q.x+R)/16);i++)for(let j=Math.floor((q.z-R)/16);j<=Math.floor((q.z+R)/16);j++){const k=i*4096+j;(RC.get(k)??RC.set(k,[]).get(k)).push(q)}}
/* how far from the nearest river edge (negative inside), and its height */
export const river=(x,z)=>{let d=99,y=-99;const l=RC.get(Math.floor(x/16)*4096+Math.floor(z/16));if(l)for(const q of l){const e=hypot(x-q.x,z-q.z)-q.w;if(e<d){d=e;y=q.y}}return[d,y]};

function raw(x,z){let h=base(x,z);const[d,y]=river(x,z);
 if(d<9){h=max(h,y+1.1);h=mix(y-3.5,h,ss(-.6,1.6,d))}
 const e=shore(x,z);if(e>.94)h=mix(min(h,-12),h,1-ss(.955,1,e));return h}
/* the grid that is both drawn and walked on */
export const GR={x:-560,z:-1250,s:2.5,nx:449,nz:593};GR.h=new Float32Array(GR.nx*GR.nz);
export const fillLand=(j0,j1)=>{for(let j=j0;j<j1;j++)for(let i=0;i<GR.nx;i++)GR.h[j*GR.nx+i]=raw(GR.x+i*GR.s,GR.z+j*GR.s)};
export const H=(x,z)=>{const u=(x-GR.x)/GR.s,v=(z-GR.z)/GR.s,i=Math.floor(u),j=Math.floor(v);if(!(i>=0&&j>=0&&i<GR.nx-1&&j<GR.nz-1))return -12;const a=u-i,b=v-j,k=j*GR.nx+i,h=GR.h,p=h[k],q=h[k+1],r=h[k+GR.nx];return a+b<1?p+(q-p)*a+(r-p)*b:h[k+GR.nx+1]+(r-h[k+GR.nx+1])*(1-a)+(q-h[k+GR.nx+1])*(1-b)};

/* streets: x0,z0,x1,z1,half width. discs: x,z,r */
export const STREETS=[[0,34,0,-138,9],[-240,-62,240,-62,5],[-230,-112,230,-112,4],[-118,-20,-118,-136,4],[118,-20,118,-136,4],[-190,-30,-190,-128,3.4],[190,-30,190,-128,3.4],
 [0,-188,0,-344,13],[-238,-191.5,238,-191.5,3],[-230,-212,230,-212,5],[-226,-306,226,-306,5],[-100,-258,-46,-258,9],[46,-258,106,-258,9],[-118,-190,-118,-212,4.5],[118,-190,118,-212,4.5],[-208,-212,-208,-306,4],[212,-212,212,-306,4],
 [0,-352,0,-484,12],[-236,-388,236,-388,5.5],[-80,-362,-80,-462,4],[80,-362,80,-462,4],[-232,-362,-232,-462,4],[232,-362,232,-462,4],[-230,-460,-62,-460,4],[62,-460,230,-460,4],[-96,-516,96,-516,20],[-62,-540,62,-540,20],[-172,-362,-172,-390,11],[172,-362,172,-382,8],
 [240,-62,251,-62,7],[-226,-306,-250,-306,5],[-240,-62,-268,-62,5],[226,-306,268,-306,4.5],[315,-306,332,-306,5],[-15,58,-15,84,3.4],[15,58,15,84,3.4],[-24,84,24,84,4.6]];
export const DISCS=[[0,34,24],[0,-256,47],[-150,-258,32],[150,-264,44],[-172,-431,29],[0,-516,30],[TEMPLE.x,TEMPLE.z,25],[SPIRE.x,SPIRE.z,25],[-250,-306,12],[SUN.x,SUN.z,24]];
const segD=(x,z,a)=>{const vx=a[2]-a[0],vz=a[3]-a[1],q=clamp(((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz||1),0,1);return hypot(x-a[0]-vx*q,z-a[1]-vz*q)-a[4]};
export const paved=(x,z)=>{let m=99;for(const s of STREETS)m=min(m,segD(x,z,s));for(const c of DISCS)m=min(m,hypot(x-c[0],z-c[1])-c[2]);if(m<6){const d=river(x,z)[0];m=max(m,3-d)}return m};
export const WATER=(x,z)=>shore(x,z)>.96?0:-999;
/* lava you would touch at this spot, or null */
export const lava=(x,z)=>{const[d,y]=river(x,z);if(d<.2)return y;const v=hypot(x-VOL.x,z-VOL.z);return v<VOL.rim*.9?VOL.lake:null};
/* volcanic ground: 0 none, 1 all black */
export const ash=(x,z)=>max(1-ss(170,300,hypot(x-VOL.x,z-VOL.z)),(1-ss(1,9,river(x,z)[0]))*.85);
