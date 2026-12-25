/* Snowhaven, the Viking city of the north: the shape of the valley, its fjord, river, frozen lake and streets.
   South to north: arrival headland, harbour, market, terrace, hill of the Great Hall, upper town, frozen lake and the peaks */
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from '../world/palette.js';

const clamp=(v,a,b)=>min(b,max(a,v));
/* ---- the places everything else is measured from ---- */
export const QY=4,SQ={x:55,z:8,y:6,r:27},HALL={x:62,z:-138,y:36,rx:66,rz:41},TERR={x:55,z:-80,rx:112,rz:33,y:19},CRAG={x:-64,z:-104,y:35,r:20},
 LAKE={x:-270,z:-402,rx:118,rz:74,y:30},ARRIVE={x:-62,z:206,y:17},TOWER={x:158,z:-520,y:172},SPIRES=[{x:62,z:-566,y:181,r:9},{x:-46,z:-606,y:198,r:11}],
 TEMPLE={x:334,z:-364,y:96,r:27},STONES={x:246,z:-332,y:58,r:19},SKALD={x:252,z:-118,r:17},SPRING={x:-424,z:-158},YARD={x:226,z:52,y:2.2},LIGHT={x:116,z:214,y:10};
/* the forge of the smiths, the quarter on the cliff (x and z: middle of its top, f: the line of its face), the round mead hall and the field for games, the barrow of the old king, and the hall of the gods in the rock over the lake */
export const FORGE={x:-146,z:-104,y:9.4},CLIFF={x:262,z:-292,y:58,hx:46,f:-269,foot:26},MEAD={x:221,z:-83,y:10.2,r:12.5},FIELD={x:246,z:-49,y:11.2,hx:30,hz:12},BARROW={x:-339,z:-111,y:22},GODS={x:-270,z:-480,y:31.5};
/* pools of the hot springs, from the top down: x, z, radius, height of the water */
export const POOLS=[[-460,-194,8.5,54],[-440,-172,10,51],[-456,-148,8,48.4],[-428,-142,11,45.6],[-404,-124,8.5,42.6]];

/* ---- the fjord: a basin before the city and an arm that leaves to the south east. Metres from the shore, above 0 in the water ---- */
export const quayZ=x=>54-18*((x-40)/135)**2,QX0=-92,QX1=178;
const ARM=[[150,122,52],[270,214,54],[372,352,62],[470,560,80],[560,900,120],[640,1500,190]];
const lineD=(x,z,L,k=2)=>{let m=1e9,t0=0;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],vx=b[0]-a[0],vz=b[1]-a[1],t=clamp(((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz),0,1),d=hypot(x-a[0]-vx*t,z-a[1]-vz*t)-mix(a[k],b[k],t);if(d<m){m=d;t0=i+t}}return[m,t0]};
export const fjord=(x,z)=>{const n=5*sin(x*.045+1)+3*sin(x*.11+z*.07),b=min(z-(x>QX0-6&&x<QX1+6?quayZ(x):quayZ(clamp(x,QX0-6,QX1+6))+n),172+n-z,x+134+4*sin(z*.09),196-x+4*sin(z*.08)),a=x>90?-lineD(x,z,ARM)[0]+n:-1e3;return max(b,a)};
export const onQuay=x=>x>QX0&&x<QX1;

/* ---- the river: from the frozen lake past the crag of the library into the harbour. x, z, half width, height ---- */
const RAW=[[-196,-352,7,29.4],[-176,-318,6.5,28.6],[-160,-292,6,27.6],[-152,-276,6,14.5],[-142,-240,7,13.2],[-128,-196,7.5,11.6],[-122,-164,7.5,10.2],[-116,-140,7,9],[-112,-126,7,4.6],[-112,-96,8,3.6],[-114,-60,8,2.6],[-116,-26,9,1.5],[-115,4,9,.7],[-112,34,10,-.15],[-108,62,12,-.9]];
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
export const RIVER=(()=>{const o=[],P=RAW;for(let i=0;i<P.length-1;i++){const p=[P[max(0,i-1)],P[i],P[i+1],P[min(P.length-1,i+2)]],n=Math.ceil(hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])/3);for(let j=0;j<n+(i===P.length-2?1:0);j++){const t=j/n;o.push({x:cr(p[0][0],p[1][0],p[2][0],p[3][0],t),z:cr(p[0][1],p[1][1],p[2][1],p[3][1],t),w:mix(p[1][2],p[2][2],t),y:mix(p[1][3],p[2][3],t)})}}
 let s=0;o.forEach((q,i)=>{if(i)s+=hypot(q.x-o[i-1].x,q.z-o[i-1].z);q.s=s;const a=o[max(0,i-1)],b=o[min(o.length-1,i+1)],l=hypot(b.x-a.x,b.z-a.z)||1;q.nx=-(b.z-a.z)/l;q.nz=(b.x-a.x)/l});return o})();
export const river=(x,z)=>{let d=99,y=-99;if(x<-60&&x>-230&&z>-390&&z<90)for(const q of RIVER){const e=hypot(x-q.x,z-q.z)-q.w;if(e<d){d=e;y=q.y}}return[d,y]};
export const lakeE=(x,z)=>hypot((x-LAKE.x)/LAKE.rx,(z-LAKE.z)/LAKE.rz)*(1+.05*sin(atan2(z-LAKE.z,x-LAKE.x)*3+1)+.03*sin(atan2(z-LAKE.z,x-LAKE.x)*7));

/* ---- ways ---- streets: x0,z0,x1,z1,half width. discs: x,z,r. Climbing paths carry their own height: x,z,y */
export const STREETS=[[62,-24,62,8,4.4],[34,6,-88,0,3.4],[-88,0,-142,0,3.2],[-142,0,-240,-6,3.4],[-240,-6,-352,-24,3],[-352,-24,-392,-84,2.6],[-392,-84,-404,-108,2.6],
 [80,8,184,-4,3.4],[184,-4,296,-34,3.4],[296,-34,404,-70,3],[-150,2,-172,70,2.8],[-172,70,-170,142,2.6],[-170,142,-122,198,2.6],[-122,198,-62,206,2.6],
 [-196,-4,-204,-96,3],[-204,-96,-206,-168,3],[-206,-168,-222,-262,2.8],[-222,-262,-246,-326,2.6],[-206,-168,-102,-168,3],[-102,-168,-64,-200,3],[-64,-200,24,-222,3.2],[24,-222,134,-222,3.2],[134,-222,206,-172,3],[206,-172,200,-88,3],[200,-88,184,-4,3],[204,-116,252,-118,2.8],[-4,-222,-22,-246,2.8],[104,-222,124,-272,2.8],
 [206,-172,238,-214,2.8],[238,-214,258,-248,2.8],[200,-75,222,-60,2.6],[-199,-50,-160,-76,2.8],[-284,-111,-309,-111,2.4],[-250,-8,-282,-96,2.6],[-282,-96,-300,-190,2.6],[184,-4,206,34,2.8]];
export const DISCS=[[SQ.x,SQ.z,SQ.r],[SKALD.x,SKALD.z,13],[ARRIVE.x,ARRIVE.z,11],[CRAG.x,CRAG.z,11],[TEMPLE.x,TEMPLE.z,15],[STONES.x,STONES.z,13],[-404,-108,5],[TOWER.x,TOWER.z,8],[262,-250,10],[222,-62,5],[-147,-79,10]];
/* the climb to the stones, the temple and the watchtower, and the short way over to the library */
export const PATHS=[[[124,-272,23],[168,-294,32],[212,-312,47],[229,-322,57.6],[246,-332,58],[264,-333,58.4],[284,-334,73],[319,-343,95.6],[334,-364,96]],[[334,-364,96],[335,-384,96.4],[336,-404,109],[306,-436,126],[262,-450,138],[222,-474,152],[190,-500,166],[175,-509,171.7],[158,-520,172]],[[14,-128,36],[-14,-118,35.6],[-40,-108,35],[-64,-104,35]]];
/* the sledge run: down from the watchtower to the edge of the upper town */
export const RUN=[[136,-508,170],[112,-484,158],[78,-470,142],[42,-462,126],[14,-438,109],[18,-406,95],[48,-380,83],[62,-350,71],[44,-320,59],[8,-306,49],[-20,-290,40],[-26,-268,31],[-24,-250,24.5],[-14,-236,20.6]];
/* stairs cut into the hill: foot x,z,y and top x,z,y, half width */
export const FLIGHTS=[[62,-25.2,6,62,-47.4,19,4.6],[62,-70.2,19,62,-99.2,36,4.6]];

/* ---- mountains: x, z, radius, height ---- */
const PEAKS=[[-330,-770,400,470],[-120,-900,330,330],[70,-770,300,330],[250,-900,360,420],[480,-700,360,390],[720,-470,330,360],[780,-150,300,300],[700,170,300,280],[520,360,190,190],[-690,-520,340,380],[-760,-190,330,330],[-700,130,330,300],[-520,400,300,260],[-220,520,290,200],[60,560,280,190],[300,560,200,210],[760,600,300,330],[-1100,-700,500,560],[-1200,100,520,480],[-700,-1250,560,600],[0,-1400,560,620],[650,-1250,560,640],[1200,-750,540,560],[1250,0,520,500],[1200,750,520,460],[-1100,850,520,430],[-300,1150,500,360],[120,1250,430,330]];
const hash=(a,b)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
const ridge=(x,z)=>{let s=0,a=1,f=.011;for(let i=0;i<4;i++){const n=1-abs(vn(x*f+i*7.3,z*f-i*3.1)*2-1);s+=a*n*n;a*=.5;f*=2.1}return s/1.9};
/* how much of the valley is left to the city. 1: all city */
const town=(x,z)=>1-ss(.80,1.16,hypot((x+5)/455,(z+100)/(z<-100?300:330)));
const mounts=(x,z)=>{let m=0;for(const[px,pz,r,h]of PEAKS){const dx=x-px,dz=z-pz,d=hypot(dx,dz);if(d>r*1.35)continue;const a=atan2(dz,dx),e=d/r*(1+.13*sin(a*3+px)+.07*sin(a*7+pz)),t=max(0,1-e);m=max(m,h*(t**1.18))}
 const k=ss(0,120,m);return m+k*(ridge(x,z)-.42)*min(120,22+m*.33)};
const n2=(x,z)=>sin(x*.026+1.3)*cos(z*.023+.4)+.5*sin(x*.06+z*.041)+.3*sin(z*.095-x*.05);
/* flat ground under buildings: x, z, radius, soft edge, height */
const PADS=[[SQ.x,SQ.z,SQ.r+3,9,SQ.y],[TEMPLE.x,TEMPLE.z,TEMPLE.r,9,TEMPLE.y],[STONES.x,STONES.z,STONES.r,9,STONES.y],[TOWER.x,TOWER.z,14,6,TOWER.y],[SKALD.x,SKALD.z,SKALD.r,9,16],[YARD.x,YARD.z,17,8,YARD.y],[ARRIVE.x,ARRIVE.z,17,8,ARRIVE.y],[LIGHT.x+8,LIGHT.z,12,7,LIGHT.y],[MEAD.x,MEAD.z,15,8,MEAD.y],[-146,-96,21,8,FORGE.y],[BARROW.x+4,BARROW.z,40,14,BARROW.y],[262,-250,11,9,CLIFF.foot]];
/* rock towers: x, z, radius, height, how far the foot spreads */
const HORNS=[[SPIRES[0].x,SPIRES[0].z,SPIRES[0].r,SPIRES[0].y],[SPIRES[1].x,SPIRES[1].z,SPIRES[1].r,SPIRES[1].y],[TOWER.x,TOWER.z,14,TOWER.y]];

/* a table of rock with steep sides: distance outside its edge */
const table=(x,z,cx,cz,hx,hz,r)=>{const a=abs(x-cx)-hx+r,b=abs(z-cz)-hz+r;return hypot(max(a,0),max(b,0))+min(0,max(a,b))-r+.9*sin(x*.21+z*.13)+.6*sin(x*.47-z*.39)};
/* ---- rooms under the ground ---- the land is cut down to their floor, and the snow over them is drawn as a roof of its own, see ground.js. x0,x1,z0,z1,floor */
export const CAVES=[[BARROW.x-18,BARROW.x+15,BARROW.z-9,BARROW.z+9,BARROW.y],[BARROW.x+14,BARROW.x+27,BARROW.z-3,BARROW.z+3,BARROW.y],[GODS.x-27,GODS.x+27,GODS.z-120,GODS.z,GODS.y]];
export const caveAt=(x,z)=>CAVES.find(c=>x>c[0]-.1&&x<c[1]+.1&&z>c[2]-.1&&z<c[3]+.1);
const pathAt=(x,z,L)=>{let m=1e9,y=0;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],vx=b[0]-a[0],vz=b[1]-a[1],t=clamp(((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz),0,1),d=hypot(x-a[0]-vx*t,z-a[1]-vz*t);if(d<m){m=d;y=mix(a[2],b[2],t)}}return[m,y]};
/* a smooth line of points every metre and a half, for the sledge */
export const smooth=(P,st=1.5)=>{const o=[];for(let i=0;i<P.length-1;i++){const p=[P[max(0,i-1)],P[i],P[i+1],P[min(P.length-1,i+2)]],n=Math.ceil(hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])/st);for(let j=0;j<n+(i===P.length-2?1:0);j++){const t=j/n;o.push([0,1,2].map(k=>cr(p[0][k],p[1][k],p[2][k],p[3][k],t)))}}return o};
export const RUNP=smooth(RUN),PATHP=PATHS.map(p=>smooth(p,4));
const box2=L=>L.reduce((b,p)=>[min(b[0],p[0]),min(b[1],p[1]),max(b[2],p[0]),max(b[3],p[1])],[1e9,1e9,-1e9,-1e9]),inB=(b,x,z,e)=>x>b[0]-e&&x<b[2]+e&&z>b[1]-e&&z<b[3]+e;
const RB=box2(RUNP),PB=PATHP.map(box2);
export const runD=(x,z)=>inB(RB,x,z,30)?pathAt(x,z,RUNP):[99,0],pathD=(x,z)=>{let r=[99,0];PATHP.forEach((p,i)=>{if(!inB(PB[i],x,z,34))return;const q=pathAt(x,z,p);if(q[0]<r[0])r=q});return r};

/* height of the land before anything is dug into it */
function base(x,z){const n=n2(x,z),c=town(x,z),ax=abs(x-20);
 let h=QY+2*ss(36,16,z)+15*ss(-30,-270,z)+(1-ss(40,90,z))*(ss(130,430,ax)*17+n*1.5*ss(100,170,ax))+ss(-290,-420,z)*16;
 if(z>40){const w=ss(-134,-210,x)+ss(200,260,x);h=max(h,mix(6,11+n*2,min(1,w)))+ss(170,240,z)*9}
 h+=mounts(x,z)*(1-c);
 /* the terrace, the hill of the hall and the crag of the library */
 {const a=atan2(z-TERR.z,x-TERR.x),e=hypot((x-TERR.x)/TERR.rx,(z-TERR.z)/TERR.rz)*(1+.035*sin(a*5+1)+.02*sin(a*11));h=max(h,mix(h,TERR.y+n*.3,1-ss(1,1.10,e)))}
 {const a=atan2(z-HALL.z,x-HALL.x),e=hypot((x-HALL.x)/HALL.rx,(z-HALL.z)/HALL.rz)*(1+.03*sin(a*6)+.02*sin(a*13+2));h=max(h,mix(h,HALL.y,1-ss(1,1.15,e)))}
 {const a=atan2(z-CRAG.z,x-CRAG.x),e=hypot(x-CRAG.x,z-CRAG.z)*(1+.05*sin(a*5+2)+.03*sin(a*9));h=max(h,mix(h,CRAG.y,1-ss(CRAG.r,CRAG.r+6.5,e)))}
 for(const[px,pz,r,y]of HORNS){const a=atan2(z-pz,x-px),d=hypot(x-px,z-pz);if(d>130)continue;const e=d*(1+.10*sin(a*3+px)+.06*sin(a*7));h=max(h,y-ss(r,r+30,e)*70-max(0,e-r-12)*1.15)}
 /* the rock behind the forge, and the cliff that carries houses */
 {const d=table(x,z,-161,-142.5,25,15,9);if(d<6)h=max(h,mix(h,24+n,1-ss(-1,5,d)))}
 {const d=table(x,z,CLIFF.x,CLIFF.f-28,CLIFF.hx,28,8);if(d<5)h=max(h,mix(h,CLIFF.y,1-ss(-.5,4,d)))}
 for(const[px,pz,r,e,y]of PADS){const q=hypot(x-px,z-pz);if(q<r+e)h=mix(y,h,ss(r,r+e,q))}
 {const d=max(abs(x-FIELD.x)-FIELD.hx,abs(z-FIELD.z)-FIELD.hz);if(d<9)h=mix(FIELD.y,h,ss(1.5,9,d))}
 {const d=max(abs(x-FORGE.x-5)-14,abs(z-FORGE.z+2)-12);if(d<4)h=mix(FORGE.y,h,ss(.5,4,d))}
 return h}
function raw(x,z){let h=base(x,z);
 {const[d,y]=pathD(x,z);if(d<18)h=mix(y,h,ss(3.4,18,d))}
 for(const[px,pz,r,e,y]of PADS.slice(1,4)){const q=hypot(x-px,z-pz);if(q<r+e)h=mix(y,h,ss(r,r+e,q))}
 {const[d,y]=runD(x,z);if(d<24){/* a hollow with banks of snow */const q=y-.6+1.9*ss(1.6,5.2,d);h=mix(q,h,ss(6,24,d))}}
 for(const[x0,z0,y0,x1,z1,y1,w]of FLIGHTS){const t=clamp((z-z0)/(z1-z0),0,1),d=abs(x-x0);if(z<z0+3&&z>z1-1&&d<w+4)h=mix(mix(y0,y1,t)-.9,h,ss(w-.6,w+3,d))}
 for(const[px,pz,r,y]of POOLS){const d=hypot(x-px,z-pz);if(d<r+16)h=mix(d<r+3?mix(y-1.5,y+.55,ss(r-3,r+1,d)):y+.55,h,ss(r+2.5,r+16,d))}
 {const e=lakeE(x,z);if(e<1.3)h=mix(LAKE.y-.6,max(h,LAKE.y+1),ss(.985,1.05,e));if(e<1)h=LAKE.y-.6}
 {const[d,y]=river(x,z);if(d<12){h=max(h,y+1.6);h=mix(y-2.2,h,ss(-1.4,2.6,d))}}
/* the mound of the barrow, cut off straight where its door is. The shelf under the gate of the gods, and the ledge over it */
 {const u=x-BARROW.x,v=z-BARROW.z,e=(u/33)**2+(v/23)**2;if(e<1&&u<28)h=BARROW.y+15*(1-e)**.72}
 {const u=abs(x-GODS.x),v=GODS.z-z;if(u<40&&v>-9&&v<12){if(v<-.1)h=mix(GODS.y,h,ss(31,40,u));else if(v<5&&u<34)h=GODS.y+44;else h=max(h,GODS.y+44+v)}}
 const f=fjord(x,z);if(f>-26){if(onQuay(x)&&z<96)h=f>-9?mix(h=max(h,QY),-6,ss(-6.4,-2.8,f)):h;else{h=mix(h,min(h,1.5-f*.5),ss(-26,-6,f));h=min(h,mix(-7,2+max(0,-f)*1.05,ss(5,-3,f)))}}
 return h}
/* the grid that is both drawn and walked on */
export const GR={x:-642,z:-762,s:3,nx:429,nz:415};GR.h=new Float32Array(GR.nx*GR.nz);/* the land as it was before the rooms were cut */GR.o=new Map;
export const fill=(j0,j1)=>{for(let j=j0;j<min(j1,GR.nz);j++)for(let i=0;i<GR.nx;i++){const x=GR.x+i*GR.s,z=GR.z+j*GR.s,h=raw(x,z),c=caveAt(x,z);if(c)GR.o.set(j*GR.nx+i,h);GR.h[j*GR.nx+i]=c?c[4]:h}};
export const far=(x,z)=>raw(x,z);
export const H=(x,z)=>{const u=(x-GR.x)/GR.s,v=(z-GR.z)/GR.s,i=Math.floor(u),j=Math.floor(v);if(!(i>=0&&j>=0&&i<GR.nx-1&&j<GR.nz-1))return -8;const a=u-i,b=v-j,k=j*GR.nx+i,h=GR.h,p=h[k],q=h[k+1],r=h[k+GR.nx];return a+b<1?p+(q-p)*a+(r-p)*b:h[k+GR.nx+1]+(r-h[k+GR.nx+1])*(1-a)+(q-h[k+GR.nx+1])*(1-b)};
/* what the feet stand on: the ice lies over the bed of the lake */
export const ground=(x,z,y=-99)=>{if(y>20){const r=roofAt(x,z);if(r!==null&&y>r-1.5)return r}return lakeE(x,z)<1.03?max(H(x,z),LAKE.y):H(x,z)};
/* the land as it lies over a room: only there. Cells in front of an entrance stay open */
export const covered=(i,j)=>{const k=j*GR.nx+i,o=GR.o;if(!(o.has(k)||o.has(k+1)||o.has(k+GR.nx)||o.has(k+GR.nx+1)))return false;const x=GR.x+i*GR.s,z=GR.z+j*GR.s;return x<0&&z>-300?x<BARROW.x+26.9:z<GODS.z-.1};
export const old=(i,j)=>{const k=j*GR.nx+i;return GR.o.get(k)??GR.h[k]};
export const roofAt=(x,z)=>{const u=(x-GR.x)/GR.s,v=(z-GR.z)/GR.s,i=Math.floor(u),j=Math.floor(v);if(!covered(i,j))return null;const a=u-i,b=v-j,p=old(i,j),q=old(i+1,j),r=old(i,j+1),t=old(i+1,j+1);return a+b<1?p+(q-p)*a+(r-p)*b:t+(r-t)*(1-a)+(q-t)*(1-b)};
export const onIce=(x,y,z)=>lakeE(x,z)<1&&y<LAKE.y+.3;

const segD=(x,z,a)=>{const vx=a[2]-a[0],vz=a[3]-a[1],q=clamp(((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz||1),0,1);return hypot(x-a[0]-vx*q,z-a[1]-vz*q)-a[4]};
/* metres to the nearest street, below 0 on it */
export const paved=(x,z)=>{let m=99;for(const s of STREETS)m=min(m,segD(x,z,s));for(const c of DISCS)m=min(m,hypot(x-c[0],z-c[1])-c[2]);
 for(const f of FLIGHTS)if(abs(x-f[0])<16)m=min(m,max(abs(x-f[0])-f[6],z-f[1],f[4]-z));
 {const f=fjord(x,z);if(f>-14&&f<2&&onQuay(x)&&z<96)m=min(m,-9-f)}
 m=min(m,max(abs(x-HALL.x)-50,abs(z+110)-9.5));m=min(m,pathD(x,z)[0]-2.6);
 return m<8?max(m,2.5-river(x,z)[0]):m};
/* water one can swim in: the harbour and the fjord, the lower river, the pools */
export const WATER=(x,z)=>{if(fjord(x,z)>-5.5)return 0;const[d,y]=river(x,z);if(d<1.5)return y;for(const[px,pz,r,h]of POOLS)if(hypot(x-px,z-pz)<r+1)return h;return -999};
export{clamp,vn,hash};
