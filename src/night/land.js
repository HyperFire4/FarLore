/* The City of Endless Night: the shape of its land. A gorge with a black river bends round the city in the south and east.
   The city climbs from the gate in the south over three terraces to the hill of the Black Cathedral.
   North is where the moon stands. West lies the basin of the raven towers, deep under the fog, and the old graveyard with the guild below it */
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from '../world/palette.js';
const clamp=(v,a,b)=>min(b,max(a,v));

/* ---- the places everything else is measured from ---- */
export const GATE={x:0,z:176},ARRIVE={x:0,z:328,y:0},PORTAL={x:0,y:0,z:352,ry:PI},SQ={x:0,z:-8,y:7,r:27},PLAZA={x:0,z:-160,y:33,hx:44,hz:28},CATH={x:0,z:-222,y:43},HILL={x:0,z:-279,hx:74,hz:66},
 GRAVE={x:-246,z:-76,y:22,r:36},CRYPT={x:-245,z:-106,y:22},GUILD={x:-245,z:-176,y:0,hx:30,hz:25},BASIN={x:-400,z:-330,rx:140,rz:150,y:-66},RTER={x:-240,z:-322,y:32,r:15},
 COURT={x:112,z:40,y:6,hx:21,hz:16},CHURCH={x:402,z:-236,y:43},OBS={x:458,z:-76,y:34},CLOCK={x:-33,z:-29,y:7},RIVER_Y=-80;
/* rooftops of the raven towers: x, z, height of the walk, half width. The first one is the highest */
export const RAVENS=[{x:-404,z:-338,y:62,r:8.5,top:1.5},{x:-318,z:-330,y:36,r:6,top:1},{x:-352,z:-404,y:47,r:6,top:1.05},{x:-466,z:-372,y:52,r:6.4,top:1.1},{x:-436,z:-268,y:44,r:6,top:1},{x:-350,z:-262,y:40,r:5.6,top:.95}];

/* ---- the gorge ---- metres outside its edge, and on which bank a point lies: 1 the city, -1 beyond */
const GORGE=[[-1500,420],[-700,335],[-380,292],[-130,262],[0,250],[130,240],[222,192],[258,96],[252,-60],[284,-220],[276,-380],[330,-640],[420,-1500]];
export const gorge=(x,z)=>{let m=1e9,s=1;for(let i=0;i<GORGE.length-1;i++){const a=GORGE[i],b=GORGE[i+1],vx=b[0]-a[0],vz=b[1]-a[1],t=clamp(((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz),0,1),d=hypot(x-a[0]-vx*t,z-a[1]-vz*t);if(d<m){m=d;s=(x-a[0])*vz-(z-a[1])*vx>0?1:-1}}return[m-42-4*sin(x*.031+z*.023)-2.2*sin(x*.09-z*.07),s]};
const basin=(x,z)=>{const a=atan2(z-BASIN.z,x-BASIN.x),e=hypot((x-BASIN.x)/BASIN.rx,(z-BASIN.z)/BASIN.rz)*(1+.035*sin(a*5+1)+.02*sin(a*11));return(e-1)*140};

/* ---- ways ---- half width, then points of x, z and height. The first is the lane of lanterns from the gate to the square */
export const STREETS=[
 [5.6,[0,188,0],[0,150,0],[-5,128,0],[-14,106,.8],[-15,86,1.8],[-6,66,3.6],[2,48,5.2],[0,30,6.6],[0,14,7]],
 [4.6,[0,-34,7],[0,-39,7]],[4.8,[0,-63,19],[0,-93,19]],[4.8,[0,-118,33],[0,-132,33]],
 [4.2,[-8,150,0],[-60,148,0],[-120,152,0],[-180,164,0],[-236,172,0]],[4.2,[8,150,0],[60,148,0],[115,140,0],[162,118,.5]],
 [3.6,[-15,86,1.8],[-70,80,2.6],[-130,88,2.4],[-190,100,1.6],[-236,172,0]],[3.6,[-4,62,4],[58,72,3],[118,82,2],[162,118,.5]],
 [4.2,[-24,-6,7],[-80,0,7.6],[-140,10,8],[-200,22,7.4],[-250,58,5],[-236,172,0]],[4.4,[24,-6,7],[80,-4,7],[140,4,6],[204,10,5]],
 [3.8,[162,118,.5],[178,60,3],[176,8,5.4]],
 [3.8,[0,-78,19],[-60,-76,19],[-120,-72,19],[-170,-62,20],[-212,-66,22]],[3.4,[-200,-64,21.4],[-222,-24,15],[-200,22,7.4]],[3.8,[0,-78,19],[60,-78,19],[120,-80,18],[176,-84,16],[166,-40,10.6],[140,4,6]],
 [3.4,[-70,80,2.6],[-84,40,5],[-80,0,7.6]],[3.4,[118,82,2],[112,62,4.6]],[3.4,[82,-4,7],[84,22,6.6],[92,40,6]],
 [4.2,[-42,-160,33],[-92,-160,33],[-148,-168,32],[-162,-120,26],[-170,-62,20]],[4.2,[42,-160,33],[96,-160,32],[160,-165,29],[190,-130,23],[176,-84,16]],
 [3.8,[-148,-168,32],[-160,-250,31],[-142,-330,30],[-80,-388,29],[0,-402,28],[80,-392,28],[150,-332,28],[176,-250,28],[160,-165,29]],
 [3.4,[-142,-330,30],[-190,-326,31.4],[-238,-322,32]],
 [3.6,[0,-402,28],[0,-450,25],[-60,-500,22],[-150,-522,20],[-240,-500,18]],[3.6,[0,-450,25],[90,-482,22],[180,-470,21],[178,-390,25],[150,-332,28]],[3.2,[-60,-500,22],[-70,-570,16],[10,-590,14],[90,-560,17],[90,-482,22]],
 [3.6,[-250,58,5],[-322,46,6],[-396,26,8],[-452,-20,11],[-446,-90,14],[-380,-112,15],[-312,-98,18.4],[-276,-84,22]],[3.2,[-322,46,6],[-330,110,3],[-286,150,1],[-236,172,0]],[3.2,[-396,26,8],[-420,100,5],[-400,170,3],[-330,190,1.6],[-286,150,1]],
 [4.2,[304,10,5],[350,6,5],[404,22,6],[444,64,8],[440,130,8],[380,170,5],[310,150,3]],[3.8,[350,6,5],[366,-60,12],[380,-126,25],[394,-176,39],[402,-196,43]],[3.4,[380,-126,25],[424,-112,31],[456,-96,34]],[3.4,[404,22,6],[470,-6,12],[530,-20,16]],[3.2,[310,150,3],[330,80,4],[350,6,5]],[3.2,[402,-270,43],[410,-330,36],[380,-390,30],[372,-460,26]],
 [4.4,[0,302,0],[0,346,0]],[3.2,[0,346,0],[46,362,1.4],[104,346,2],[150,330,3]]];
/* round and square places: x, z, radius, height. x, z, half sizes, height */
export const DISCS=[[SQ.x,SQ.z,SQ.r,SQ.y],[0,150,17,0],[ARRIVE.x,334,15,0],[RTER.x,RTER.z,RTER.r,RTER.y],[OBS.x,OBS.z,20,OBS.y],[-236,172,9,0],[162,118,8,.5],[-245,-66,8,22]];
export const RECTS=[[PLAZA.x,PLAZA.z,PLAZA.hx,PLAZA.hz,PLAZA.y],[COURT.x,COURT.z,COURT.hx+2,COURT.hz+2,COURT.y],[CHURCH.x,CHURCH.z+22,22,16,CHURCH.y],[0,-217,38,5,CATH.y],[CRYPT.x,CRYPT.z+14,2.6,22,22],[0,-279,70,62,CATH.y]];
/* stairs cut into the slope: x, z and height of the foot, z and height of the top, half width */
export const FLIGHTS=[[0,-38.6,7,-62.6,19,5.2],[0,-92.6,19,-118.4,33,5.2]];
/* long stone bridges. x0,z0,x1,z1, height, half width */
export const DECKS=[[0,303,0,187,0,5.6],[203,10,306,10,5,4.6],[73,-262,366,-250,43,3.6]];

const SEG=[];for(const[w,...p]of STREETS)for(let i=0;i<p.length-1;i++)SEG.push([...p[i],...p[i+1],w]);
const segD=(x,z,s)=>{const vx=s[3]-s[0],vz=s[4]-s[1],t=clamp(((x-s[0])*vx+(z-s[1])*vz)/(vx*vx+vz*vz||1),0,1);return[hypot(x-s[0]-vx*t,z-s[1]-vz*t)-s[6],mix(s[2],s[5],t)]};
const FADE=30,near=(x,z,e)=>SEG.filter(s=>x>min(s[0],s[3])-e&&x<max(s[0],s[3])+e&&z>min(s[1],s[4])-e&&z<max(s[1],s[4])+e);
const rect=(x,z,r)=>{const a=abs(x-r[0])-r[2],b=abs(z-r[1])-r[3];return hypot(max(a,0),max(b,0))+min(0,max(a,b))};
const n2=(x,z)=>sin(x*.026+1.3)*cos(z*.023+.4)+.5*sin(x*.06+z*.041)+.3*sin(z*.095-x*.05);
/* the terraces of the city before anything is built */
const terr=(x,z)=>{const q=z+7*sin(x*.021+1)+3*sin(x*.057),k=1-.42*ss(170,330,abs(x));let y=7*ss(66,34,q)+12*k*ss(-60,-66,q)+14*k*ss(-111,-117,q);y-=16*ss(-380,-560,z)*k;return y};
const banks=(x,z)=>{const s=1.2+n2(x,z)*1.4+ss(330,430,z+abs(x)*.12)*26,e=5+n2(x,z)*1.5+ss(40,-150,z)*20+ss(480,620,x)*30;return mix(s,e,ss(170,300,x+(210-z)*.6))};
const hash=(a,b)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
function raw(x,z){const[g,bank]=gorge(x,z),t=bank>0?terr(x,z):banks(x,z);let h=t;
 /* hills under the great houses */
 {const d=rect(x,z,[HILL.x,HILL.z,HILL.hx,HILL.hz]);if(d<8)h=mix(CATH.y,h,ss(.5,4.5,d))}
 {const a=atan2(z-CHURCH.z,x-CHURCH.x),d=hypot(x-CHURCH.x,(z-CHURCH.z)*.86)*(1+.03*sin(a*7));if(d<74)h=mix(CHURCH.y,h,ss(44,74,d))}
 {const d=hypot(x-OBS.x,z-OBS.z);if(d<60)h=mix(OBS.y,h,ss(22,60,d))}
 {const d=hypot(x-GRAVE.x,(z-GRAVE.z)*.9);if(d<GRAVE.r+26)h=mix(GRAVE.y,h,ss(GRAVE.r+4,GRAVE.r+26,d))}
 {const d=rect(x,z,[GUILD.x,-164,38,48]);if(d<14)h=mix(max(h,24.5),h,ss(2,14,d))}
 /* streets lie level from side to side, and so do the plots along them */
 {let W=0,Y=0,C=0;for(const s of near(x,z,FADE+7)){const[d,y]=segD(x,z,s);if(d>FADE)continue;const c=1-ss(13,FADE,d),w=c/(max(0,d)+.05)**2;W+=w;Y+=w*y;C=max(C,c)}
  for(const[a,b,r,y]of DISCS){const d=hypot(x-a,z-b)-r;if(d>FADE)continue;const c=1-ss(12,FADE,d),w=c/(max(0,d)+.05)**2;W+=w;Y+=w*y;C=max(C,c)}
  for(const r of RECTS.slice(0,3)){const d=rect(x,z,r);if(d>20)continue;const c=1-ss(9,20,d),w=c/(max(0,d)+.05)**2;W+=w;Y+=w*r[4];C=max(C,c)}
  if(W>0)h=mix(h,Y/W,C)}
 {const d=rect(x,z,[HILL.x,HILL.z,HILL.hx,HILL.hz]);if(d<6)h=mix(CATH.y,h,ss(.3,4,d))}
 for(const[x0,z0,y0,z1,y1,w]of FLIGHTS){const u=clamp((z-z0)/(z1-z0),0,1),d=abs(x-x0);if(z<z0+2&&z>z1-1&&d<w+3)h=mix(max(y0-.02,mix(y0,y1,u)-1.1),h,ss(w-.4,w+2.4,d))}
 /* under the cathedral stairs */if(abs(x)<30&&z<-187&&z>-212)h=min(h,PLAZA.y);
 {const b=basin(x,z);if(b<14)h=mix(BASIN.y+6*vn(x*.03,z*.03),h,ss(-9,1.5,b+3*(vn(x*.09,z*.09)-.5)))}
 if(g<16){const e=g+5*(vn(x*.075+7,z*.075)-.5);h=mix(RIVER_Y-3+3*vn(x*.05,z*.05)+(g>-12?4*ss(-12,-7,g):0),h,ss(-9,.5,e));}
 /* the house of the crypt stands level */if(abs(x-CRYPT.x)<8.6&&z<-97&&z>-124.5)h=min(h,CRYPT.y-.35);
 return h}

/* ---- rooms under the ground ---- x0,x1,z0,z1, height of the floor at z1 and z0. The stairs of the crypt lead down to the hall */
export const CAVES=[[CRYPT.x-3,CRYPT.x+3,-152,-110,22,0],[GUILD.x-GUILD.hx-3,GUILD.x+GUILD.hx+3,GUILD.z-GUILD.hz-3,GUILD.z+GUILD.hz+2,0,0]];
export const caveAt=(x,z)=>CAVES.find(c=>x>c[0]-.1&&x<c[1]+.1&&z>c[2]-.1&&z<c[3]+.1);
const floorOf=(c,z)=>c===CAVES[1]?-4:c[4]===c[5]?c[4]:mix(c[4],c[5],clamp((c[3]-z)/(c[3]-c[2]-6),0,1))-1.0;
/* the grid that is both drawn and walked on */
export const GR={x:-645,z:-660,s:3,nx:431,nz:361};GR.h=new Float32Array(GR.nx*GR.nz);GR.o=new Map;
export const fill=(j0,j1)=>{for(let j=j0;j<min(j1,GR.nz);j++)for(let i=0;i<GR.nx;i++){const x=GR.x+i*GR.s,z=GR.z+j*GR.s,h=raw(x,z),c=caveAt(x,z);if(c)GR.o.set(j*GR.nx+i,h);GR.h[j*GR.nx+i]=c?floorOf(c,z):h}};
export const far=(x,z)=>{const[g]=gorge(x,z);const h=6*n2(x*.4,z*.4)+ss(500,1500,hypot(x,z))*30;return g<10?mix(RIVER_Y,h,ss(-8,8,g)):h};
export const H=(x,z)=>{const u=(x-GR.x)/GR.s,v=(z-GR.z)/GR.s,i=Math.floor(u),j=Math.floor(v);if(!(i>=0&&j>=0&&i<GR.nx-1&&j<GR.nz-1))return 0;const a=u-i,b=v-j,k=j*GR.nx+i,h=GR.h,p=h[k],q=h[k+1],r=h[k+GR.nx];return a+b<1?p+(q-p)*a+(r-p)*b:h[k+GR.nx+1]+(r-h[k+GR.nx+1])*(1-a)+(q-h[k+GR.nx+1])*(1-b)};
export const covered=(i,j)=>{const k=j*GR.nx+i,o=GR.o;if(!(o.has(k)||o.has(k+1)||o.has(k+GR.nx)||o.has(k+GR.nx+1)))return false;return GR.z+j*GR.s<CRYPT.z-15};
export const old=(i,j)=>{const k=j*GR.nx+i;return GR.o.get(k)??GR.h[k]};
export const roofAt=(x,z)=>{const u=(x-GR.x)/GR.s,v=(z-GR.z)/GR.s,i=Math.floor(u),j=Math.floor(v);if(!covered(i,j))return null;const a=u-i,b=v-j,p=old(i,j),q=old(i+1,j),r=old(i,j+1),t=old(i+1,j+1);return a+b<1?p+(q-p)*a+(r-p)*b:t+(r-t)*(1-a)+(q-t)*(1-b)};
export const ground=(x,z,y=-99)=>{const r=roofAt(x,z);return r!==null&&y>r-1.5?r:H(x,z)};
/* what lies on top there: the land over the rooms */
export const top=(x,z)=>roofAt(x,z)??H(x,z);

/* metres to the nearest paving, below 0 on it */
export const paved=(x,z)=>{let m=99;for(const s of near(x,z,12))m=min(m,segD(x,z,s)[0]);for(const c of DISCS)m=min(m,hypot(x-c[0],z-c[1])-c[2]);for(const r of RECTS)m=min(m,rect(x,z,r));for(const f of FLIGHTS)if(abs(x-f[0])<16)m=min(m,max(abs(x-f[0])-f[5],z-f[1],f[3]-z));
 if(gorge(x,z)[0]<6)m=max(m,1.5);return m};
/* how much of a point belongs to the built city */
export const urban=(x,z)=>{const g=gorge(x,z)[0],b=basin(x,z);return min(ss(3,9,g),ss(6,16,b))*(z>200?0:1)};
export const WATER=(x,z)=>gorge(x,z)[0]<-9?RIVER_Y+1:-999;
/* the deck of a bridge at that place, or null */
export const deck=(x,z)=>{for(const[x0,z0,x1,z1,y,w]of DECKS){const vx=x1-x0,vz=z1-z0,L=hypot(vx,vz),t=((x-x0)*vx+(z-z0)*vz)/L,d=abs((x-x0)*vz-(z-z0)*vx)/L;if(t>-.5&&t<L+.5&&d<w)return y}return null};
export const inBasin=(x,z)=>basin(x,z);
export{clamp,vn,hash,rect,segD,SEG};
