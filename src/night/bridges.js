/* The way into the city: the bridge of ravens, the iron gate between its two lantern bearers, the city wall, and the other great bridges */
import {K,LO,low,fine,S0,S1,S2,S3,S4,SL,W0,W1,W2,IRON,AMBER,AMB2,BLUE,DARK,GOLD,PURP,RED,slab,rings,spire,pinnacle,plate,arch,lancet,win,door,bracket,lantern,arcade,ribs,balus,banner,crow,limb,glowAt,spikes,gable,chain,
 V,T,C,M4,put,box,cyl,lathe,tube,at,soft,flat,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {chunk,chunks} from '../world/blocks.js';
import {H,GATE,DECKS,RIVER_Y,gorge} from './land.js';
import {design,set,shine,wallZ,lampAt} from './town.js';
import {figs} from './figs.js';

/* blue flames, small amber fires, and places where ravens like to sit: x, y, z, facing */
export const BLUES=[],FIRES=[],PERCH=[];
/* something large that stands once. f draws it finely, and simply beyond swap metres */
export const both=(f,swap=170)=>{chunk(f,2600);const n=chunks.length,c=chunks.at(-1);chunk(low(f),9001);if(chunks.length>n)Object.assign(c,{lo:chunks.pop(),swap});else c.far=swap;/* nothing left of it from afar */return c};
/* paving on something built: x0..x1, z0..z1 at height y, in the frame of the builder */
export const paveQ=(x0,x1,z0,z1,y,k=K.ground)=>{const nx=max(1,Math.round((x1-x0)/6)),nz=max(1,Math.round((z1-z0)/6)),g=new T.PlaneGeometry(x1-x0,z1-z0,nx,nz).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,-3,1);const q=new T.BufferGeometry().copy(g);put(q,'#3a4048',k,M4((x0+x1)/2,y,(z0+z1)/2))};
export const brazier=(x,y,z,s=1,blue=true)=>{at(x,y,z,0,()=>{put(lathe([[0,0],[.42,0],[.40,.12],[.14,.24],[.12,.5],[.34,.62],[.5,.8],[.62,1.12],[.56,1.12],[.40,.84],[0,.80]],LO.on?6:10),IRON,0);fine(()=>{for(let i=0;i<8;i++){const a=i/8*PI*2;limb(IRON,0,[V(sin(a)*.34,.66,cos(a)*.34),V(sin(a)*.62,.92,cos(a)*.62),V(sin(a)*.62,1.36,cos(a)*.62)],[.035,.03,.02],5,4,0)}put(new T.TorusGeometry(.62,.035,4,14).rotateX(PI/2),IRON,0,M4(0,1.22,0))})},s)};
let BRZ;export const fireBowl=(x,y,z,s=1)=>set(BRZ,x,y,z,0,s);
export const flame=(x,y,z,s,blue)=>{(blue?BLUES:FIRES).push({x,y:y+.86*s,z,s:s*.95,h:s*1.9});shine(x,y+1.6*s,z,12+s*3,blue?BLUE:'#ff9a3a',1.25)};
/* balustrades in pieces of four metres with a post at the end */
let RAIL,POST;export const rails=()=>{BRZ=design(()=>brazier(0,0,0,1),60,420);RAIL=design(()=>{balus(3.6);slab(S2,K.stone,2,.62,0,.44,1.24,.5);slab(S3,K.stone,2,1.29,0,.58,.14,.62)},80,700);POST=design(()=>{slab(S2,K.stone,0,.8,0,1.3,1.6,1.3);slab(S3,K.stone,0,1.66,0,1.55,.2,1.55);slab(S1,K.stone,0,.1,0,1.5,.3,1.5);brazier(0,1.72,0,1.05)},90,900)};
/* a row of them from a to b at height y */
export const railing=(x0,z0,x1,z1,y,ravens=0,skip)=>{const L=hypot(x1-x0,z1-z0),n=max(1,Math.round(L/4)),ry=atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){const t=(i+.5)/n,x=mix(x0,x1,t),z=mix(z0,z1,t);if(skip?.(x,z))continue;set(RAIL,x,y,z,ry,1);for(let k=0;k<3;k++)if(rnd()<ravens){const u=(k-1)*1.1;PERCH.push([x+cos(ry)*u,y+1.12,z-sin(ry)*u,ry+(rnd()<.5?0:PI)+rr(-.7,.7)])}}};

const bridge=([x0,z0,x1,z1,y,w],n,d,o={})=>{const L=hypot(x1-x0,z1-z0),ry=atan2(-(z1-z0),x1-x0);both(()=>at(x0,y,z0,ry,()=>{at(0,-.25,0,0,()=>arcade(L,n,w*2+.9,d,o));paveQ(0,L,-w,w,.03);for(const s of[-1,1]){slab(S2,K.stone,L/2,-.12,s*(w+.15),L,.5,.9);fine(()=>slab(S3,K.stone,L/2,-.62,s*(w+.42),L,.26,.4))}}),200);return{L,ry}};
export const bridges=()=>{
 /* the bridge of ravens */const[x0,z0,,z1,,w]=DECKS[0];bridge(DECKS[0],4,86,{pier:6,crown:3.4,c:S1});for(const s of[-1,1]){for(let i=0;i<4;i++){const z=300-i*31.5,z2=z-31.5;if(i<4){set(POST,s*(w+.1),0,z,0);flame(s*(w+.1),1.72,z,1.05,true)}railing(s*(w+.1),z-1.1,s*(w+.1),max(z2+1.1,190),0,.36)}}
 /* over the gorge to the eastern bank, with lamps */{const D=DECKS[1],{L}=bridge(D,1,60,{pier:16,crown:4,c:S1,k:.62});for(const s of[-1,1]){railing(D[0]+2,D[1]+s*(D[5]+.1),D[2]-2,D[3]+s*(D[5]+.1),D[4],.10);for(let i=0;i<5;i++)lampAt(D[0]+8+i*21,D[4],D[1]+s*(D[5]-.4),PI/2)}}
 /* the viaduct from the cathedral hill to the church: two tiers of arches */{const D=DECKS[2],L=hypot(D[2]-D[0],D[3]-D[1]),ry=atan2(-(D[3]-D[1]),D[2]-D[0]);both(()=>at(D[0],D[4],D[1],ry,()=>{at(0,-.25,0,0,()=>arcade(L,14,D[5]*2+.8,24,{pier:3.6,crown:2,c:S1}));at(0,-24.2,0,0,()=>arcade(L,14,D[5]*2+2.4,104,{pier:4.4,crown:3,c:S0}));slab(S2,K.stone,L/2,-24.2,0,L,.8,D[5]*2+3.2);paveQ(0,L,-D[5],D[5],.03);for(const s of[-1,1])slab(S2,K.stone,L/2,-.12,s*(D[5]+.15),L,.5,.8)}),260);
  const c=cos(ry),s=sin(ry);for(const e of[-1,1]){const u=e*(D[5]+.1);railing(D[0]+4*c+u*s,D[1]-4*s+u*c,D[2]-6*c+u*s,D[3]+6*s+u*c,D[4],.05);}for(let i=0;i<13;i++){const e=i%2?1:-1,t=12+i*22,u=e*(D[5]-.5);lampAt(D[0]+t*c+u*s,D[4],D[1]-t*s+u*c,ry+PI/2)}}};

/* ---- the wall ---- */
const merlons=(L,z,y,n)=>{for(let i=0;i<n;i++)slab(S2,K.stone,((i+.5)/n-.5)*L,y+.62,z,L/n*.58,1.25,.62)};
export const wall=()=>{const SEG=design(()=>{slab(S1,K.stone,0,-1.5,0,12.1,25,2.6);slab(S2,K.stone,0,11.1,1.45,12.1,.5,.9);slab(S2,K.stone,0,11.9,1.6,12.1,1.1,.62);merlons(12,1.6,12.4,LO.on?3:5);fine(()=>{const n=9,A=arch(.86,1.15,3);plate([[-6,0],[6,0],[6,1.5],[-6,1.5]],.55,S2,K.stone,M4(0,9.5,1.5),Array.from({length:n},(_,i)=>A.map(([x,y])=>[x+(i+.5)*12/n-6,y+.01]).reverse()));slab(S0,K.stone,0,2.0,1.0,12.1,.5,1.0);lancet(0,4.4,1.32,.35,2.2,0,null,{n:1})});slab(S2,K.stone,0,11.1,-1.1,12.1,.3,.5)},100,1500);
 const TOW=design(()=>{for(let i=0;i<3;i++)slab(S1,K.stone,0,-2+i*6.2,0,7.4-i*.3,i?6.4:26,7.4-i*.3);slab(S2,K.stone,0,14.6,0,8.4,1.4,8.4);slab(S1,K.stone,0,15.4,0,8.0,.3,8.0);for(let a=0;a<4;a++)at(0,0,0,a*PI/2,()=>{merlons(8.2,3.85,15.2,LO.on?3:4);lancet(0,9.4,3.5,.9,2.6,0,a%2?AMBER:null);fine(()=>{lancet(0,3.2,3.62,.5,2.2,0,null);for(let k=0;k<6;k++)plate([[0,0],[.6,0],[0,-1.2]],.4,S3,K.stone,M4((k-2.5)*1.35,14,3.4,[1,1,1],[0,-PI/2,0]))})})},110,1500);
 let last=null;for(let x=-256;x<=186;x+=12){if(abs(x+4)<17||abs(x-8)<14&&x>0){}const X=x,z=wallZ(X),za=wallZ(X-6),zb=wallZ(X+6),ry=atan2(-(zb-za),12);if(abs(X)>15)set(SEG,X,H(X,z)-0,z,ry,1)}for(const x of[-262,-214,-166,-118,-70,-27,27,70,118,166,190]){const z=wallZ(x);set(TOW,x,H(x,z),z,atan2(-(wallZ(x+6)-wallZ(x-6)),12))}
};
/* ---- the gate ---- two spired pylons, an iron arch full of thorns, two leaves that stand open for ever */
const bars=(w,h,top,n)=>{for(let i=0;i<=n;i++){const x=i/n*w,y=top(i/n);put(new T.CylinderGeometry(.05,.05,y,5),IRON,0,M4(x,y/2,0));if(!LO.on){put(new T.ConeGeometry(.10,.55,5),IRON,0,M4(x,y+.2,0));if(i%2)put(new T.OctahedronGeometry(.12,0),IRON,0,M4(x,h*.42,0))}}for(const y of[.25,h*.40,h*.45,h*.80])box(IRON,0,w/2,y,0,w,.14,.12);fine(()=>{for(let i=0;i<n;i++){const x=(i+.5)/n*w;put(new T.TorusGeometry(w/n*.38,.03,4,10),IRON,0,M4(x,h*.425,0))}for(const s of[0,1])limb(IRON,0,[V(w*.06,h*(.05+s*.42),0),V(w*.5,h*(.20+s*.42),.03),V(w*.94,h*(.36+s*.38),0)],[.05,.05,.05],10,4,0)});for(const x of[0,w])box(IRON,0,x,h*.42,0,.2,h*.84,.2)};
export const gate=()=>{const Z=GATE.z,GW=8;both(()=>at(0,0,Z,0,()=>{
  for(const s of[-1,1])at(s*(GW+2.2),0,0,0,()=>{rings([[3.1,3.1,-10],[3.1,3.1,1.6],[2.7,2.7,2.2],[2.6,2.6,17]],S1,K.stone);slab(S3,K.stone,0,17.1,0,6,.6,6);for(let a=0;a<4;a++)at(0,0,0,a*PI/2,()=>{lancet(0,4.0,2.66,1.6,7,0,null,{n:2});plate([[-2.4,0],[2.4,0],[0,4.4]],.5,S2,K.stone,M4(0,17.4,2.3));lancet(0,17.8,2.56,1,2.2,0,AMBER);fine(()=>{ribs([V(-2.5,17.4,2.6),V(0,21.9,2.6),V(2.5,17.4,2.6)],.24,S3)})});for(const a of[-1,1])for(const b of[-1,1]){fine(()=>slab(S2,K.stone,a*2.45,8.2,b*2.45,1,17,1));pinnacle(a*2.5,17.2,b*2.5,1,5.4)}spire(0,18,0,2.6,14,8,SL[2]);});
  /* side walls join the pylons to the towers */for(const s of[-1,1]){slab(S1,K.stone,s*18.6,-1.5,0,11,25,2.6);slab(S2,K.stone,s*18.6,11.6,0,11,1.2,3.2)}
  /* the arch */const top=t=>9.4+4.2*sin(t*PI);for(const e of[0,1])limb(IRON,0,Array.from({length:9},(_,i)=>V(mix(-GW,GW,i/8),9.6+4.4*sin(i/8*PI)+e*1.6,0)),Array(9).fill(.17),24,6,0);const N=LO.on?14:28;for(let i=0;i<=N;i++){const t=i/N,x=mix(-GW,GW,t),y=9.6+4.4*sin(t*PI);put(new T.CylinderGeometry(.05,.05,1.7,4),IRON,0,M4(x,y+.8,0));put(new T.ConeGeometry(.13,1.0+.9*sin(t*PI)*(i%2),5),IRON,0,M4(x,y+2.2,0));if(!LO.on&&i<N&&i%2===0)put(new T.TorusGeometry(.42,.045,4,12),IRON,0,M4(mix(-GW,GW,(i+1)/N),9.6+4.4*sin((i+1)/N*PI)+.8,0))}
  crow(0,16.4,0,1.7,IRON,0);put(new T.ConeGeometry(.2,2.6,6),IRON,0,M4(0,18.6,0));
  /* the leaves */for(const s of[-1,1])at(s*(GW-.2),0,-.4,s>0?PI-(-1.18):-1.18-0,()=>{const n=LO.on?6:11;at(0,0,0,0,()=>bars(GW-.4,9,t=>9+3.4*sin(t*PI/2),n))});
  for(const s of[-1,1]){bracket(s*(GW+2.2),4.6,3.1,0,1.1,1.5);bracket(s*(GW-.45),4.6,0,-s*PI/2,.9,1.3)}
 }),190);for(const s of[-1,1]){shine(s*10.2,4.5,Z+4.3,13);shine(s*7,4.5,Z-.2,11);
  /* the lantern bearers */const x=s*20,z=Z+9.4;both(()=>at(x,0,z,0,()=>{rings([[4.4,4.4,-14],[4.4,4.4,1.2],[3.7,3.7,1.8],[3.5,3.5,5],[4.1,4.1,5.5],[4.1,4.1,6.2]],S1,K.stone);fine(()=>{for(let a=0;a<4;a++)at(0,0,0,a*PI/2,()=>{ribs(arch(3.4,2.7,4).map(([p,q])=>V(p,2+q,3.62)),.16,S3)})})}),150);
  figs.raise('bearer',x,6.2,z,1.12,s*-.10,160,s<0);shine(x+s*-1.5,H(x,z)+5,z+5,16,AMBER,1.2)}
 for(const s of[-1,1])for(let k=0;k<3;k++)PERCH.push([s*(8.4+k*1.6),17.45,Z+3.0,rr(-.6,.6)])};
