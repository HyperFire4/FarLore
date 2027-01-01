/* Clockwork City: the shape of the whole. Districts lie on giant gear wheels at different heights over a deep full of steam, joined by iron bridges.
   South is the terrace where one arrives, in the middle the Great Clock, east the station, west the chasm of the titan, north the docks of the airships.
   There is no land here: what carries him are the wheels and bridges themselves */
import {PI,sin,cos,abs,min,max,hypot,atan2,mix} from '../world/palette.js';
export const TAU=PI*2,DEEP=-190,GAL=-24,FOG=-62;
export const clamp=(v,a,b)=>min(b,max(a,v));
/* the wheels: middle, radius, height. hole: radius of the chasm. turn: this one goes round when the clock strikes */
export const P_={
 terrace:{x:0,z:330,r:27,y:34,name:'Terrace of the first view'},south:{x:0,z:178,r:74,y:6,name:'Cogwheel Quarter'},clock:{x:0,z:-20,r:92,y:12,name:'Square of the Great Clock'},
 station:{x:210,z:-20,r:84,y:12,name:'Gear Street'},ring:{x:-300,z:-20,r:150,y:12,hole:96,name:'Rim of the titan'},garden:{x:-132,z:140,r:46,y:10,name:'Brass Gardens'},
 boiler:{x:140,z:140,r:52,y:10,name:'Boiler Quarter'},foundry:{x:-110,z:-210,r:58,y:24,name:'The Foundry'},turning:{x:112,z:-196,r:54,y:20,turn:true,name:'The Turning Quarter'},docks:{x:0,z:-330,r:40,y:50,name:'Sky docks'}};
export const PLATES=Object.entries(P_).map(([id,p])=>Object.assign(p,{id}));
export const TOWER={x:0,z:-20,y:12,w:19,hall:12.5,dial:128,room:108,top:216},TITAN={x:-300,z:-20,y:0},HEART={x:0,z:-20,y:-20,r:38,pit:0};
export const HALL={x0:226,x1:392,z:-20,w:31,y:12},PORTAL={x:0,y:34,z:351,ry:PI},ARRIVE={x:0,z:313,y:34};
/* the part of the turning quarter that turns */
export const TURN={r:45.5};
/* ---- bridges ---- from wheel to wheel, half width, and what sort. They touch the rims, so a wheel may turn under their ends */
const link=(a,b,w,kind='truss')=>{const A=P_[a],B=P_[b],dx=B.x-A.x,dz=B.z-A.z,L=hypot(dx,dz),u=dx/L,v=dz/L;return{from:a,to:b,w,kind,x0:A.x+u*(A.r-.6),z0:A.z+v*(A.r-.6),y0:A.y,x1:B.x-u*(B.r-.6),z1:B.z-v*(B.r-.6),y1:B.y}};
export const BRIDGES=[link('terrace','south',4.6,'stairs'),link('south','clock',5.6),link('clock','station',7),link('clock','ring',5.6),link('south','garden',3.4),link('garden','ring',3.4),link('south','boiler',3.4),link('boiler','station',3.4),link('clock','foundry',3.8),link('clock','turning',3.8),link('foundry','docks',3.2,'stairs'),link('turning','docks',3.2,'stairs'),link('foundry','ring',3.4),link('station','turning',3.4)];
for(const b of BRIDGES){b.L=hypot(b.x1-b.x0,b.z1-b.z0);b.dx=(b.x1-b.x0)/b.L;b.dz=(b.z1-b.z0)/b.L;b.ry=atan2(-b.dz,b.dx)}
/* ---- roads on the wheels ---- rays from the middle: angle (0 south, 90 east), from, to, half width. rings: radius, half width */
const ang=(a,b)=>atan2(P_[b].x-P_[a].x,P_[b].z-P_[a].z),ray=(a,b,w,r0=0)=>({a:ang(a,b),r0,r1:P_[a].r,w});
export const ROADS={
 terrace:{rays:[],rings:[]},south:{rays:[ray('south','clock',6),ray('south','terrace',6),ray('south','garden',3.6),ray('south','boiler',3.6)],rings:[[45,3.4]]},
 clock:{rays:['south','station','ring','foundry','turning'].map(b=>ray('clock',b,b==='south'||b==='station'?6.5:4.6,40)),rings:[[47,5]]},
 station:{rays:[ray('station','clock',9),{a:PI/2,r0:0,r1:16,w:9},{a:0,r0:0,r1:84,w:4,off:-38},{a:PI,r0:0,r1:84,w:4,off:-38},ray('station','turning',3.4,46),ray('station','boiler',3.4,46)],rings:[]},
 ring:{rays:[ray('ring','clock',5.6,104),ray('ring','garden',3.6,104),ray('ring','foundry',3.6,104),{a:-PI/2,r0:104,r1:150,w:4}],rings:[[113,4.6]]},
 garden:{rays:[ray('garden','south',3.4),ray('garden','ring',3.4)],rings:[[26,2.6]]},boiler:{rays:[ray('boiler','south',3.4),ray('boiler','station',3.4)],rings:[[26,3]]},
 foundry:{rays:[ray('foundry','clock',4),ray('foundry','docks',3.6),ray('foundry','ring',3.6)],rings:[[27,3.2]]},turning:{rays:[0,1,2,3].map(i=>({a:i*PI/2-.566,r0:0,r1:54,w:3.8})),rings:[[50,4.4]]},docks:{rays:[],rings:[]}};
/* metres to the nearest road of a wheel, below 0 on it. u, v: from its middle. off: a ray that starts beside the middle, along x */
export const road=(id,u,v)=>{let m=99;const R=ROADS[id];for(const o of R.rays){const x=u-(o.off??0),s=sin(o.a),c=cos(o.a),t=clamp(x*s+v*c,o.r0,o.r1);m=min(m,hypot(x-s*t,v-c*t)-o.w)}const r=hypot(u,v);for(const[q,w]of R.rings)m=min(m,abs(r-q)-w);return m};
/* the floor of the station and the platform of the city line behind it stand on arches of their own */
export const LINE_X=409,inHall=(x,z,m=0)=>x>214&&x<LINE_X-1.75+m&&abs(z-HALL.z)<HALL.w+m;
/* what the lift carries: its floor, moved by machine.js */
export const LIFT={y:12};
/* ---- what is underfoot ---- the highest wheel or bridge below this height, or the deep */
const onB=(b,x,z)=>{const u=x-b.x0,v=z-b.z0,t=u*b.dx+v*b.dz,d=abs(u*b.dz-v*b.dx);return t>=0&&t<=b.L&&d<b.w?mix(b.y0,b.y1,t/b.L):null};
export const plateAt=(x,z,y=1e9)=>{let b=null;for(const p of PLATES){const d=hypot(x-p.x,z-p.z);if(d<p.r&&d>=(p.hole??0)&&p.y<=y+1.2&&(!b||p.y>b.y))b=p}return b};
export const bridgeAt=(x,z,y)=>{for(const b of BRIDGES){const h=onB(b,x,z);if(h!==null&&abs(h-y)<4)return b}return null};
export const ground=(x,z,y=1e9)=>{let h=DEEP;const p=plateAt(x,z,y);if(p)h=p.y;if(inHall(x,z)&&HALL.y<=y+1.2)h=max(h,HALL.y);for(const b of BRIDGES){if(b.kind==='stairs')continue;const q=onB(b,x,z);if(q!==null&&q>h&&q<=y+1.2)h=q}
 const d=hypot(x-TOWER.x,z-TOWER.z);if(d<HEART.r&&HEART.y<=y+1.2&&h<HEART.y&&d>HEART.pit)h=HEART.y;if(d<WELL){h=LIFT.y<=y+1.2?LIFT.y:HEART.y}return h};
/* the well in the tower through which the lift goes down */
export const WELL=3.1,inHole=(x,z)=>hypot(x-TOWER.x,z-TOWER.z)<WELL;
/* for the builder, who always means the top */
export const top=(x,z)=>{let h=DEEP;const p=plateAt(x,z);if(p)h=p.y;if(inHall(x,z))h=max(h,HALL.y);if(hypot(x-TITAN.x,z-TITAN.z)<100&&h<GAL)h=GAL;for(const b of BRIDGES){const q=onB(b,x,z);if(q!==null&&q>h)h=q}return h};
export const H=()=>DEEP,WATER=()=>-999,paved=()=>-3;
