/* The shape of the land around the town: the Spirit Forest on every side, its glowing river, and the Great Lake past the Forest Gate.
   Only numbers here. The town keeps its own fine grid; everything outside of it is read from a coarser one */
import {PI,sin,cos,abs,min,max,hypot,floor,atan2,mix,ss} from './palette.js';

/* the town's own ground reaches this far */
export const BOX={x0:-304,x1:304,z0:-608,z1:32};
export const boxD=(x,z)=>{const u=max(BOX.x0-x,x-BOX.x1),v=max(BOX.z0-z,z-BOX.z1);return u>0&&v>0?hypot(u,v):max(u,v)};
/* a smooth line through points [x,z,...rest], with one sample about every step metres */
const line=(P,step=4)=>{const out=[],n=P.length;for(let i=0;i<n-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n-1,i+2)],m=max(1,Math.round(hypot(c[0]-b[0],c[1]-b[1])/step));
  for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t;out.push(b.map((_,j)=>j<2?.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3):mix(b[j],c[j],t)))}}out.push(P[n-1].slice());return out};
/* the closest sample of some lines, looked up through a coarse table */
const table=(L,cell)=>{const g=new Map,key=(i,j)=>i*8192+j;L.forEach((p,i)=>{const k=key(floor(p[0]/cell),floor(p[1]/cell));(g.get(k)??g.set(k,[]).get(k)).push(p)});
  return(x,z)=>{let b=null,m=cell*cell;const I=floor(x/cell),J=floor(z/cell);for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++){const l=g.get(key(i,j));if(l)for(const p of l){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m){m=d;b=p}}}return b?[Math.sqrt(m),b]:null}};

/* =============== PLACES =============== */
export const SPIRIT={x:-600,z:-640,y:46};            /* the Great Spirit Tree */
export const LAKE={x:0,z:335,rx:290,rz:172,y:-16},ISLE={x:0,z:330,r:40,y:-9};
export const LEDGE={x:-424,z:6,y:70};                /* Spirit Overlook */
export const HOLLOW={x:436,z:-300,y:38},SHRINE={x:150,z:-770,y:40},RUIN={x:-470,z:-330,y:35},VILLAGE={x:150,z:148};
export const GUARD={x:0,z:-708,y:42},MEADOW={x:404,z:-62,y:42,r:40},MOONGATE={x:-185,z:-661},CIRCLE={x:462,z:-424,y:41},TEMPLE={x:-396,z:128,y:34},STAIR={x:284,z:-672,y:44};
/* x, z, water level, half width. The level drops at two falls */
export const RIVER=line([[-583,-540,34,8],[-560,-498,33,12],[-610,-430,32,13],[-590,-360,31,14],[-520,-310,31,14],[-500,-240,30,14],[-560,-180,30,15],[-560,-120,29,15],[-515,-72,29,14],[-498,-52,28.6,13],[-495,-46,10,13],[-492,0,10,17],[-486,60,9.4,14],[-440,130,9,13],[-370,205,8.6,13],[-306,262,8,12],[-292,274,8,11]]);
export const FALLS=[{x:-496.5,z:-49,y0:28.6,y1:10,w:13,ry:0},{x:-278,z:287,y0:8,y1:LAKE.y,w:11,ry:.82}];
const near=table(RIVER,82);
/* tall falls over the lake's cliffs: angle seen from the middle of the lake, width, height of the lip */
export const TALL=[[PI*.5+.24,9,58],[PI*.5-.30,13,66],[PI*.5-.72,7,52],[.12,10,50],[PI*.5+.80,8,48]];
/* forest trails, about four metres wide */
const TR=[
 [[0,17],[1,50],[-4,86],[-2,120],[0,150]],
 [[-194,-128],[-222,-140],[-250,-146],[-300,-142],[-350,-120],[-392,-60],[-396,-34],[-404,-10],[-418,4]],
 [[-392,-60],[-420,-120],[-436,-190],[-446,-270],[-464,-322]],
 [[-464,-322],[-452,-400],[-470,-480],[-508,-536],[-542,-543],[-568,-560],[-588,-588],[-596,-612]],
 [[-508,-536],[-478,-590],[-444,-650],[-380,-690],[-250,-672],[-120,-650],[0,-640],[90,-690],[146,-746]],
 [[0,-520],[6,-580],[0,-640]],
 [[90,-690],[200,-670],[320,-620],[400,-520],[430,-400],[432,-320]],
 [[432,-320],[410,-220],[372,-150],[310,-130],[250,-138],[222,-134],[194,-128]],
 [[410,-220],[430,-110],[410,0],[340,90],[250,128],[170,136],[90,138],[30,140],[0,142]],
 [[-404,-10],[-396,60],[-330,120],[-240,140],[-130,140],[-50,140],[0,140]],
 [[-421,-138],[-408,-134],[-394,-129]]];
export const TRAILS=TR.map(p=>line(p,2));const nearT=table(TRAILS.flat(),13);
/* the Grove of Portals and the road to it. The wild plants are sown as if it were not there (hush), so that the forest stays as it was, and are taken out of it afterwards */
export const GROVE={x:-106,z:90,y:2,r:33};const LANE=line([[-2,96],[-22,95],[-44,92],[-66,90],[-90,90]],2);let quiet=false;export const hush=q=>{quiet=q};
export const trail=(x,z)=>{const n=nearT(x,z);let d=n?n[0]-2.7:99;if(!quiet&&x<8&&x>-150&&z>40&&z<140){d=min(d,hypot(x-GROVE.x,z-GROVE.z)-12.5);for(const p of LANE)d=min(d,hypot(p[0]-x,p[1]-z)-2.6)}return d};
/* level ground: x, z, radius, height, softness */
export const PADS=[[LEDGE.x+4,LEDGE.z,15,LEDGE.y,36],[RUIN.x,RUIN.z,20,RUIN.y,16],[-566,-262,13,34,14],[SHRINE.x,SHRINE.z,26,SHRINE.y,26],[HOLLOW.x,HOLLOW.z,38,HOLLOW.y,30],[404,18,14,40,22],[-300,-690,16,42,20],[GUARD.x,GUARD.z,27,GUARD.y,26],[MEADOW.x,MEADOW.z,30,MEADOW.y,34],[CIRCLE.x,CIRCLE.z,15,CIRCLE.y,20],[TEMPLE.x,TEMPLE.z,18,TEMPLE.y,22],[STAIR.x,STAIR.z,13,STAIR.y,20],[VILLAGE.x,VILLAGE.z,16,-11.2,20],[VILLAGE.x+46,VILLAGE.z+6,14,-11,18],[VILLAGE.x-44,VILLAGE.z-4,12,-10.6,18]];

/* =============== HEIGHT =============== */
const wob=(x,z)=>sin(x*.021+1)*cos(z*.018+.6)*8+sin(x*.05+z*.037)*2.6+sin(z*.071-x*.02)*1.5;
/* metres outside of the lake's shore, and how much of a cliff that shore is */
export const lakeD=(x,z)=>{const u=(x-LAKE.x)/LAKE.rx,v=(z-LAKE.z)/LAKE.rz,q=hypot(u,v)||1e-3,a=atan2(v,u),k=1+.045*sin(a*5+1)+.028*sin(a*11)+.012*sin(a*23);return[(q-k)*hypot(x-LAKE.x,z-LAKE.z)/q,ss(-.62,-.30,v/q),a]};
export const shore=a=>{const k=1+.045*sin(a*5+1)+.028*sin(a*11)+.012*sin(a*23),x=LAKE.x+cos(a)*LAKE.rx*k,z=LAKE.z+sin(a)*LAKE.rz*k;return[x,z]};
export const river=(x,z)=>near(x,z);
export function wild(x,z,town){const n=wob(x,z);let h=40+n;
 /* a long ridge between the town and the river valley, and the valley itself */
 const mz=ss(120,30,z)*ss(-880,-740,z);h=mix(h,60+n*.6,ss(-335,-400,x)*ss(-500,-450,x)*mz);h=mix(h,31+n*.18,(1-ss(80,175,abs(x+552)))*mz);
 {const d=hypot(x-SPIRIT.x,z-SPIRIT.z);if(d<190)h=mix(SPIRIT.y,h,ss(46,180,d))}
 /* the far rim, where the land closes */
 const rim=max(ss(-770,-900,x),ss(500,620,x),ss(-850,-970,z),ss(490,600,z));h+=rim*(48+n*1.6);
 const r=near(x,z);if(r){const[d,[,,l,w]]=r;h=mix(l+2+n*.1,h,ss(w+2,w+60,d));if(d<w+4)h=mix(l-3.4,h,ss(w-5,w+4,d))}
 {const[d,c]=lakeD(x,z);if(d<230){const low=LAKE.y+1.1+max(0,d)*.115+n*.15*ss(20,80,d),cl=mix(LAKE.y,max(h,14+rim*30+22*ss(-.2,.7,(z-LAKE.z)/LAKE.rz)+n*.7),ss(-1,13+4*sin(x*.13+z*.1),d));h=mix(mix(low,h,ss(110,220,d)),cl,c);
   if(r&&r[0]<r[1][3]+10&&r[1][2]>LAKE.y+2&&d>4)h=mix(r[1][2]-3.4,h,ss(r[1][3]-5,r[1][3]+4,r[0]));
   if(d<5)h=mix(LAKE.y-3-7*ss(5,70,-d),h,ss(-4,5,d));const i=hypot(x-ISLE.x,z-ISLE.z)*(1+.06*sin(x*.2)+.05*cos(z*.23));if(i<70)h=max(h,mix(ISLE.y,LAKE.y-11,ss(ISLE.r-14,ISLE.r+22,i)))}}
 h=mix(town,h,ss(0,96,boxD(x,z)));
 for(const[a,b,R,y,k]of PADS){const d=hypot(x-a,z-b)-R;if(d<k)h=mix(y,h,ss(0,k,d))}
 {const d=hypot(x-GROVE.x,z-GROVE.z)-GROVE.r;if(d<24)h=mix(GROVE.y,h,ss(0,24,d))}/* the road climbs to it evenly */if(z>70&&z<116&&x>-80&&x<0){const k=ss(-2,-74,x),e=abs(z-93);h=mix(mix(-6.2,GROVE.y,k),h,min(1,ss(3,15,e)+ss(-14,-1,x)))}
 return h}
/* the level of the water here, or -999 */
export const wildWater=(x,z)=>{if(boxD(x,z)<0)return-999;const[d]=lakeD(x,z);if(d<4)return LAKE.y;const r=near(x,z);return r&&r[0]<r[1][3]+1?r[1][2]:-999};
/* 0 in the town and by the lake, 1 deep among the trees */
export const deep=(x,z)=>ss(20,100,boxD(x,z))*ss(70,190,lakeD(x,z)[0]);

/* =============== THE GRID =============== */
export const OG={x:-960,z:-1000,s:4,nx:401,nz:401};OG.h=new Float32Array(OG.nx*OG.nz);
export const fillWild=town=>{for(let j=0;j<OG.nz;j++)for(let i=0;i<OG.nx;i++){const x=OG.x+i*OG.s,z=OG.z+j*OG.s;OG.h[j*OG.nx+i]=boxD(x,z)<=0?town(x,z):wild(x,z,town(x,z))}};
export const wildH=(x,z)=>{const u=min(OG.nx-1.001,max(0,(x-OG.x)/OG.s)),v=min(OG.nz-1.001,max(0,(z-OG.z)/OG.s)),i=floor(u),j=floor(v),a=u-i,b=v-j,k=j*OG.nx+i,h=OG.h,p=h[k],q=h[k+1],r=h[k+OG.nx],s=h[k+OG.nx+1];return a+b<1?p+(q-p)*a+(r-p)*b:s+(r-s)*(1-a)+(q-s)*(1-b)};
