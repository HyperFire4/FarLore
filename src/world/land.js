/* The shape of the land, streets, canals, root bridges and decks */
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from './palette.js';
import {fillWild,wildH,wildWater,trail} from './wild.js';

/* =============== THE LAND =============== */
const CZ=-440,YC=26,PZ=-128;                       /* citadel, its ground level, market square */
/* three great trees. dir: which way the ramps wind. a0,a1: where the lower and upper ramps start. ba: which way the door faces */
const TREES=[
 {k:'C',name:'Tree citadel',x:0,z:CZ,y:YC,dir:1,a0:1.99,a1:1.02,ba:PI/2,falls:[[1.35,7,44],[2.85,6,44],[1.95,5,84]],wd:'#a8683c',roofs:['#ff6a1f','#1fa7a8'],leaf:['#2f9a3e','#46b03a','#1f8a48'],dome:'#1fa7a8'},
 {k:'L',name:'Lantern tree',x:-230,z:-250,y:16,dir:1,a0:.35,a1:.5,ba:0,falls:[[1.2,7,44],[2.4,6,44],[5.1,5,84]],wd:'#7a5674',roofs:['#8a4fd0','#2f6fe0'],leaf:['#157a78','#1f9a8a','#2b6fa0'],dome:'#ffbf2f'},
 {k:'B',name:'Blossom tree',x:230,z:-250,y:16,dir:-1,a0:PI-.35,a1:PI-.5,ba:PI,falls:[[PI-1.2,7,44],[PI-2.4,6,44],[PI-5.1,5,84]],wd:'#b98a72',roofs:['#e8436a','#ffbf2f'],leaf:['#ff8fb8','#ffb3cf','#f56a9c'],dome:'#e8436a'}];
const SW=[4.3,4],FH=[45,85],FR=45.2,TAU=PI*2,mod=a=>((a%TAU)+TAU)%TAU,adiff=(a,b)=>atan2(sin(a-b),cos(a-b)),R0=45.4,R1=51;
/* streets: x0,z0,x1,z1,half width */
const STREETS=[[0,-384,0,-384,1],[-196,PZ,196,PZ,3.6],[-160,-250,160,-250,3.8],[-78,-60,-78,-325,3],[78,-60,78,-325,3],[-150,-60,-150,-196,3],[150,-60,150,-196,3],[-150,-60,150,-60,3],[-130,-325,130,-325,3],[152,-94,164,-94,2.6]];
const SQUARES=[[0,PZ,15.5],[-78,-250,8],[78,-250,8],[78,PZ,8],[-150,PZ,7],[150,PZ,7],[0,-250,9.5],[-52,-291,8.6]];
const hs=(x,z)=>sin(x*.03+2)*cos(z*.026)*4+sin(x*.08+z*.05)*1.3,bend=z=>sin(z*.05)*.6;
const CAN={x:-118,z:PZ,y:-2,w:-3.2,hw:26},canalD=(x,z)=>min(max(abs(x-CAN.x)-4,abs(z-CAN.z)-46),max(abs(z+162)-4,abs(x-CAN.x)-CAN.hw));
const LB={x:43,z:-290,y:15};
/* level ground under things that need it: x, z, radius. Height is the natural height at the middle */
const SHOPS=[['inn',-13.6,-84,8.6],['inn',14.6,-226,8.6],['inn',-94,-117.6,8.6],['bakery',34,-118.4,7],['bakery',-13,-176,7],['fruitshop',-32,-137.4,6.4],['fruitshop',60,-118,6.4],['magic',-44,-240,6.6],['magic',-97,-139.4,6.6],['magic',86.4,-178,6.6],['smith',140.6,-104,7.4],['smith',159.4,-112,7.4],['smith',140.6,-182,7.4]];
const KILNS=[[160,-76,0],[161,-64,1],[140,-84,0],[160,-150,1],[140,-164,0],[161,-178,1]],MILLS=[[-262,-122,1.1],[-236,-70,.7],[258,-150,-1.2],[-268,-172,1.3]],CENTRES=[[-78,-250,0],[78,-250,1],[78,PZ,0],[-150,PZ,1],[150,PZ,2],[0,-250,3]];
const PADS=[...SHOPS.map(s=>[s[1],s[2],s[3]+1.5]),...KILNS.map(k=>[k[0],k[1],5.5]),...MILLS.map(m=>[m[0],m[1],7]),...CENTRES.map(c=>[c[0],c[1],5]),[0,PZ,17],[42,-152,8],[-52,-296,25]].map(p=>({x:p[0],z:p[1],r:p[2],y:null})),PB=6;
/* the exact shape. H below reads it back from the same grid that is drawn, so nothing hovers over the visible ground */
function raw(x,z){const w=5.5+12*(1-ss(10,20,abs(z-PZ))),ax=abs(x),d=max(0,ax-w);
 let h=-13*ss(-8,-110,z)+(YC+13)*ss(-165,-362,z);h+=ss(0,14,d)*1.2+ss(20,200,d)*12*ss(10,-60,z)+ss(-45,16,z)*ss(16,70,ax)*24+hs(x,z)*(.35+.65*ss(250,330,ax))*ss(6,30,d);
 for(const p of PADS){if(p.y===null||abs(x-p.x)>p.r+PB||abs(z-p.z)>p.r+PB)continue;const q=hypot(x-p.x,z-p.z)-p.r;if(q<PB)h=mix(h,p.y,1-ss(0,PB,q))}
 const cq=max(ax<0?0:abs(x-CAN.x)-47,abs(z-CAN.z)-52);if(cq<20){h=mix(h,CAN.y,1-ss(0,20,cq));h-=3.6*(1-ss(0,2,canalD(x,z)))}
 const lq=max(abs(x-LB.x)-29,abs(z-LB.z)-26);if(lq<8)h=mix(h,LB.y,1-ss(0,8,lq));
 for(const t of TREES){const q=hypot(x-t.x,z-t.z);if(q<110){h=mix(h,t.y,1-ss(74,108,q));h-=4*ss(57.6,59.6,q)*(1-ss(61.5,68,q))}}return h}
{const ys=PADS.map(p=>raw(p.x,p.z));PADS.forEach((p,i)=>p.y=ys[i])}
const GR={x:-304,z:-608,s:2,nx:305,nz:321};GR.h=new Float32Array(GR.nx*GR.nz);for(let j=0;j<GR.nz;j++)for(let i=0;i<GR.nx;i++)GR.h[j*GR.nx+i]=raw(GR.x+i*GR.s,GR.z+j*GR.s);
/* the land outside is drawn in steps twice as long: along the seam, every other point sits halfway between its neighbours */
{const{nx,nz,h}=GR;for(let i=1;i<nx;i+=2)for(const j of[0,nz-1])h[j*nx+i]=(h[j*nx+i-1]+h[j*nx+i+1])/2;for(let j=1;j<nz;j+=2)for(const i of[0,nx-1])h[j*nx+i]=(h[(j-1)*nx+i]+h[(j+1)*nx+i])/2}
fillWild(raw);
function townH(x,z){const u=(x-GR.x)/GR.s,v=(z-GR.z)/GR.s,i=Math.floor(u),j=Math.floor(v);if(!(i>=0&&j>=0&&i<GR.nx-1&&j<GR.nz-1))return wildH(x,z);const a=u-i,b=v-j,k=j*GR.nx+i,h=GR.h,p=h[k],q=h[k+1],r=h[k+GR.nx];return a+b<1?p+(q-p)*a+(r-p)*b:h[k+GR.nx+1]+(r-h[k+GR.nx+1])*(1-a)+(q-h[k+GR.nx+1])*(1-b)}
const segD=(x,z,a)=>{const vx=a[2]-a[0],vz=a[3]-a[1],q=min(1,max(0,((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz||1)));return hypot(x-a[0]-vx*q,z-a[1]-vz*q)-a[4]};
const PATH=[-3,-361,-31,-375,2.6];                  /* to the portal */
const townPaved=(x,z)=>{if(z>20||z<-540||abs(x)>300)return trail(x,z);let m=z>CZ+50?abs(x+bend(z))-4.4:99;for(const s of STREETS)m=min(m,segD(x,z,s));m=min(m,segD(x,z,PATH));for(const c of SQUARES)m=min(m,hypot(x-c[0],z-c[1])-c[2]);for(const t of TREES)m=min(m,hypot(x-t.x,z-t.z)-57);return m};
/* root bridges, and small arched bridges: a curved deck from one point to another */
const BRG=[];const addB=b=>{b.dx=b.x1-b.x0;b.dz=b.z1-b.z0;b.L=hypot(b.dx,b.dz);b.nx=-b.dz/b.L;b.nz=b.dx/b.L;b.R=b.L/2+abs(b.S)+6;b.mx=(b.x0+b.x1)/2;b.mz=(b.z0+b.z1)/2;b.at=(t,o=0)=>{const l=b.S*sin(t*PI)+o;return[b.x0+b.dx*t+b.nx*l,mix(b.y0,b.y1,t)+b.arch*sin(t*PI),b.z0+b.dz*t+b.nz*l]};BRG.push(b);return b};
const brP=(b,x,z)=>{if(abs(x-b.mx)>b.R||abs(z-b.mz)>b.R)return null;const px=x-b.x0,pz=z-b.z0,t=(px*b.dx+pz*b.dz)/(b.L*b.L);if(t<-.004||t>1.004)return null;const l=px*b.nx+pz*b.nz-b.S*sin(t*PI);return abs(l)<b.w+.15?{t,l,y:mix(b.y0,b.y1,t)+b.arch*sin(t*PI)+.06}:null};
for(const[i,j,f,S,arch]of[[0,1,0,-16,-5],[0,2,0,16,-5],[0,1,1,-10,12],[0,2,1,10,12],[1,2,0,0,9],[1,2,1,0,24]]){const A=TREES[i],B=TREES[j],a=atan2(B.z-A.z,B.x-A.x),b=addB({x0:A.x+cos(a)*44.7,z0:A.z+sin(a)*44.7,y0:A.y+FH[f],x1:B.x-cos(a)*44.7,z1:B.z-sin(a)*44.7,y1:B.y+FH[f],S,arch,w:2.6,root:1,f});(A.br??=[[],[]])[f].push(a);(B.br??=[[],[]])[f].push(a+PI)}
/* flat or sloping decks (docks, stairs): y runs from y0 to y1 along the deck */
const DECKS=[],deck=(x,z,ry,hx,hz,y0,y1=y0)=>DECKS.push({x,z,c:cos(ry),s:sin(ry),hx,hz,y0,y1,R:hypot(hx,hz)});
const townWater=(x,z)=>{for(const t of TREES){const q=hypot(x-t.x,z-t.z);if(q>57&&q<69)return t.y-1.6}return canalD(x,z)<1?CAN.w:wildWater(x,z)};

/* the active place decides the shape of the land. See region.js */
const TOWNLAND={H:townH,paved:townPaved,WATER:townWater},LAND={...TOWNLAND};
const H=(x,z)=>LAND.H(x,z),paved=(x,z)=>LAND.paved(x,z),WATER=(x,z)=>LAND.WATER(x,z);

export {TOWNLAND,LAND,GR,SHOPS,KILNS,MILLS,CENTRES,CZ,YC,PZ,TREES,SW,FH,FR,TAU,mod,adiff,R0,R1,STREETS,CAN,canalD,LB,H,paved,BRG,addB,brP,DECKS,deck,WATER};
