/* The Hanging City: a city that hangs upside down from the belly of a floating mountain. There is no ground here, only what people have hung up:
   platforms (PLATS) and the ways between them (WAYS). Everything one can stand on is listed here, so that people, lamps, railings and names all know it.
   All measures in metres. 0 is the height of the main square. Under everything lies a sea of storm clouds */
import {PI,sin,cos,abs,min,max,hypot,atan2,floor,mix,ss} from '../world/palette.js';
export const TAU=PI*2;
/* noise that is always the same, without the shared row of random numbers */
const hs=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
export const noise=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hs(i,j),hs(i+1,j),a),mix(hs(i,j+1),hs(i+1,j+1),a),b)};
export const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1+3)*.28+noise(x*4.3+1,y*4.3+9)*.17;

/* ---- the mountain ---- everything in it turns round the great hole in the floor of the winch cavern */
export const HUB={x:0,z:-30,hole:17,cave:57,floor:92,top:150,shaft:11};
export const CLOUDS=-165,DROP=-128;/* who falls below DROP is thrown back up by the wind */
const around=a=>{const v=noise(cos(a)*1.9+5,sin(a)*1.9+5),w=noise(cos(a)*6+31,sin(a)*6+9);/* 0 south, 90 east */const s=sin(a),c=cos(a);return(c>0?mix(212,168,c*c):mix(212,262,c*c))*(s>0?mix(1,.97,s*s):mix(1,1.14,s*s))*(.92+.16*v+.07*w)};
export const edgeR=around;
/* belly of the mountain at this spot, or null where there is none */
export const roofY=(x,z)=>hypot(x-HUB.x,z-HUB.z)>=around(atan2(x-HUB.x,z-HUB.z))?null:belly(x,z);
export const belly=(x,z)=>{const dx=x-HUB.x,dz=z-HUB.z,r=hypot(dx,dz),a=atan2(dx,dz),e=min(1,r/around(a));const n=fbm(x*.021+9,z*.021+4),k=abs(noise(x*.045+3,z*.045+8)-.5)*2;return 57+22*n-7*(1-k)*ss(20,40,r)+ss(.72,1,e)*17-4*ss(30,17,r)};
export const overhead=(x,z)=>roofY(x,z)!==null;
/* the mountain from above */
export const peakY=(x,z)=>{const dx=x-HUB.x,dz=z-HUB.z,r=hypot(dx,dz),a=atan2(dx,dz),e=min(1,r/around(a)),n=fbm(x*.016+2,z*.016+6),k=1-abs(noise(x*.03+1,z*.03+2)-.5)*2;return 82+(1-e)**.75*(96+74*n)+30*k*k*ss(1,.7,e)*ss(20,70,r)};

/* ---- what one can stand on ---- x, z: middle, y: height. hx, hz: half sizes, ry: turned by. r: a round one. in: half width of the tower in its middle */
const to=(x,z)=>atan2(HUB.x-x,HUB.z-z);
const P=(id,name,x,z,y,o)=>({id,name,x,z,y,ry:0,...o});
const T=(id,name,x,z,y,hw,o={})=>P(id,name,x,z,y,{hx:hw+3.4,hz:hw+3.4,in:hw,ry:to(x,z),...o});
export const PLATS=[
 P('arr','Platform of arrivals',0,112,8,{hx:8.5,hz:11.5,wood:1}),
 P('gate','Gate of chains',0,60,3,{hx:12,hz:7.5,wood:1}),
 P('sq','Chain Square',HUB.x,HUB.z,0,{r:27,well:4.1,wood:1}),
 T('t1','Ropemakers\' tower',-58,16,2,7.5),
 T('t3','Tower of the nine lamps',-56,-86,5,6),
 T('t4','The storm bell',2,-116,-3,7.5),
 T('t5','Weather tower',58,-92,-6,6),
 T('t6','Tower of kites',78,-24,3,7.5),
 T('t7','Tinkers\' tower',56,34,-2,6),
 P('mk','Hanging market',-107,-38,0,{hx:6.5,hz:74,wood:1,long:1}),
 T('v1','Vane tower',128,-36,5,6),
 P('yard','Wind docks',190,-38,2,{hx:25,hz:46,rock:1}),
 P('p1','North pier',252,-74,2,{hx:39,hz:3.6,wood:1,pier:1}),
 P('p2','Great pier',262,-38,2,{hx:49,hz:4.6,wood:1,pier:1}),
 P('p3','Gliders\' pier',248,-2,2,{hx:35,hz:3.6,wood:1,pier:1}),
 /* higher walks round the same towers */
 T('t1u','High walk of the ropemakers',-58,16,18,7.5,{up:1}),
 T('t3u','High walk of the nine lamps',-56,-86,21,6,{up:1}),
 T('t6u','High walk of the kites',78,-24,19,7.5,{up:1}),
 P('loft','Vayren\'s loft',110,26,21,{hx:7.5,hz:8,ry:-2.2,wood:1}),
 /* below the square */
 P('mid','Under the square',HUB.x,HUB.z,-27,{r:8.5,well:4.1,wood:1}),
 P('low','The lowest lantern',HUB.x,HUB.z,-54,{r:10,core:.5,wood:1}),
 P('u1','Undertown',-40,-62,-28,{hx:8,hz:7,wood:1,ry:to(-40,-62)}),
 P('u2','Undertown',38,-66,-29,{hx:8,hz:7,wood:1,ry:to(38,-66)}),
 P('u3','Undertown',34,12,-26,{hx:8,hz:7,wood:1,ry:to(34,12)}),
 P('u4','Undertown',-34,8,-29,{hx:8,hz:7,wood:1,ry:to(-34,8)}),
 /* inside of the mountain */
 P('cav','The winch cavern',HUB.x,HUB.z,HUB.floor,{r:HUB.cave-1,well:HUB.hole,rock:1}),
];
export const AT=Object.fromEntries(PLATS.map(p=>[p.id,p]));
/* into the frame of a platform, and back */
export const into=(p,x,z)=>{const c=cos(p.ry),s=sin(p.ry),a=x-p.x,b=z-p.z;return[a*c-b*s,a*s+b*c]},outof=(p,u,v)=>{const c=cos(p.ry),s=sin(p.ry);return[p.x+u*c+v*s,p.z-u*s+v*c]};
/* where the way from the middle of p towards x, z crosses its edge. k: how far along instead of the middle, for long platforms */
const exit=(p,x,z)=>{const[u,v]=into(p,x,z),l=hypot(u,v);if(p.r)return[p.x+(x-p.x)/l*(p.r-.25),p.z+(z-p.z)/l*(p.r-.25)];if(p.long){const t=max(-p.hz+4,min(p.hz-4,v));return outof(p,(u<0?-1:1)*(p.hx-.25),t)}const k=min((p.hx-.25)/max(1e-6,abs(u)),(p.hz-.25)/max(1e-6,abs(v)));return outof(p,u*k,v*k)};
/* ---- the ways ---- rope: a bridge of ropes that sags, wood: a straight one on chains, 4 metres wide */
const W=(a,b,kind='rope',o={})=>{const A=AT[a],B=AT[b],p=o.pa??exit(A,B.x,B.z),q=o.pb??exit(B,o.pa?.[0]??A.x,o.pa?.[1]??A.z),L=hypot(q[0]-p[0],q[1]-p[1]);return{a,b,kind,w:kind==='wood'?2.1:1.25,x0:p[0],z0:p[1],y0:A.y,x1:q[0],z1:q[1],y1:B.y,L,sag:kind==='wood'?0:o.sag??min(4.2,L*.055),dx:(q[0]-p[0])/L,dz:(q[1]-p[1])/L}};
const mk=AT.mk,side=(z)=>[mk.x+mk.hx-.25,z];
export const WAYS=[
 W('arr','gate'),W('gate','sq','wood'),W('gate','t1'),W('gate','t7'),
 W('sq','t1','wood'),W('sq','t3'),W('sq','t4','wood'),W('sq','t5'),W('sq','t6','wood'),W('sq','t7'),
 W('t3','t4'),W('t4','t5'),W('t5','t6'),W('t6','t7'),
 W('mk','t1','rope',{pa:side(20)}),W('mk','sq','wood',{pa:side(-30)}),W('mk','t3','rope',{pa:side(-92)}),
 W('t6','v1'),W('v1','yard','wood'),
 W('t1u','t3u'),W('t6u','loft'),
 W('mid','u1'),W('mid','u2'),W('mid','u3'),W('mid','u4'),
 W('yard','p1','wood',{pa:[214,-74],pb:[213.4,-74]}),W('yard','p2','wood',{pa:[214,-38],pb:[213.4,-38]}),W('yard','p3','wood',{pa:[214,-2],pb:[213.4,-2]}),
].filter(w=>w.L>1);
export const wayY=(w,t)=>mix(w.y0,w.y1,t)-4*w.sag*t*(1-t);
/* where one steps over to the ships: nothing bars the way there */
const GANG={p1:[[244,-77.6,1],[272,-70.4,1]],p2:[[262,-42.6,1],[240,-33.4,1],[311,-38,1.3]],p3:[[232,1.6,1]]};
/* the gaps in the railing of a platform: where a way begins. The piers meet the yard without one */
export const gapsOf=p=>{const g=[];for(const w of WAYS){if(w.a===p.id)g.push([w.x0,w.z0,w.w]);if(w.b===p.id)g.push([w.x1,w.z1,w.w])}if(p.pier)g.push([p.x-p.hx,p.z,p.hz+.3]);for(const q of GANG[p.id]??[])g.push(q);if(p.id==='yard')for(const q of['p1','p2','p3'])g.push([p.x+p.hx,AT[q].z,AT[q].hz+.2]);return g};
/* is he over this platform? m: metres to spare */
export const onPlat=(p,x,z,m=0)=>{if(p.r){const q=hypot(x-p.x,z-p.z);return q<p.r+m&&q>(p.well??p.core??0)-m}const[u,v]=into(p,x,z);return abs(u)<p.hx+m&&abs(v)<p.hz+m&&!(p.in&&abs(u)<p.in-m&&abs(v)<p.in-m)};
const onWay=(w,x,z,m=0)=>{const a=x-w.x0,b=z-w.z0,t=(a*w.dx+b*w.dz)/w.L,l=a*w.dz-b*w.dx;return t>=0&&t<=1&&abs(l)<w.w+m?t:null};
/* the height of the deck at this spot that lies nearest to y, or null */
export const deckAt=(x,z,y=0,m=.4)=>{let b=null,d=1e9;const c=h=>{const q=abs(h-y);if(q<d){d=q;b=h}};for(const p of PLATS)if(onPlat(p,x,z,m))c(p.y);for(const w of WAYS){const t=onWay(w,x,z,m);if(t!==null)c(wayY(w,t))}return b};
/* what belongs to which: the platform or way he is on, for the name of the place */
export const where=(x,y,z)=>{for(const p of PLATS)if(abs(y-p.y)<(p.id==='cav'?40:3.5)&&onPlat(p,x,z,.6))return p;for(const w of WAYS){const t=onWay(w,x,z,.6);if(t!==null&&abs(y-wayY(w,t))<3)return w}return null};
/* no way, no platform within r of this spot, in the heights from y0 to y1 */
export const clear=(x,z,r,y0=-1e3,y1=1e3)=>{for(const p of PLATS){if(p.y<y0||p.y>y1)continue;if(p.r?hypot(x-p.x,z-p.z)<p.r+r:(q=>hypot(max(0,abs(q[0])-p.hx),max(0,abs(q[1])-p.hz))<r)(into(p,x,z)))return false}for(const w of WAYS){if(max(w.y0,w.y1)<y0||min(w.y0,w.y1)>y1)continue;const a=x-w.x0,b=z-w.z0,t=max(0,min(w.L,a*w.dx+b*w.dz));if(hypot(a-w.dx*t,b-w.dz*t)<r+w.w)return false}return true};
/* the lift between the square and the cavern, and the portal */
export const LIFT={x:HUB.x,z:HUB.z+13.2,r:2.5,y0:.12,y1:HUB.floor+.02};
export const PORTAL={x:0,z:118.2,y:8.05,ry:PI};
/* rising winds: x, z, radius, from, to, speed */
export const WINDS=[[-34,-4,6,-120,44,15],[24,-86,6,-120,44,15],[19,86,7,-120,46,15],[-84,-62,6,-120,40,15],[100,-62,7,-120,46,16],[236,34,10,-120,292,30],[150,62,9,-120,120,20],[-20,160,9,-120,150,20]];
export const H=()=>-420,paved=()=>99,WATER=()=>-999;
