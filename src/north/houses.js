/* The homes of Snowhaven: twenty designs (homes.js), set along the streets, and everything that stands beside them */
import {K,TAU,W0,W1,W2,W3,W4,CARVE,SH,ST1,ST2,ST3,SNOW,WARM,GOLD,RED,BLUE,CREAM,slab,band,extrude,quilt,cap,drift,side,roof,dragonHead,window_,door,barrel,crate,firewood,shield,banner,lampPost,fence,chimney,limb,
 V,T,C,M4,put,box,cyl,lathe,at,soft,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {mkVar,place,mkGround} from '../world/instancing.js';
import {DESIGNS} from './homes.js';
import {lamps} from '../world/solids.js';
import {H,paved,river,fjord,runD,pathD,lakeE,STREETS,FLIGHTS,HALL,CRAG,SQ,SKALD,POOLS,TERR,YARD,WATER,DISCS,ARRIVE} from './land.js';

/* where smoke rises: x, y, z */
export const SMOKES=[];
let HV=[],LAMP1,LAMP2,GR=null;const BOX=[];/* what is built already: x,z,ry,hx,hz */
export const designs=()=>{BOX.length=SMOKES.length=0;HV=DESIGNS.map(d=>{const v=mkVar(d.f,d.low,90,1500);v.w=d.w;v.l=d.l;v.o=d;return v});LAMP1=mkVar(()=>lampPost(false),()=>{put(new T.CylinderGeometry(.07,.1,4,4,1,true),W1,0,M4(0,1.8,0));put(new T.OctahedronGeometry(.34,0),'#ffc65a',K.glow,M4(.85,2.95,0))},60,480);LAMP2=mkVar(()=>lampPost(true),()=>{put(new T.CylinderGeometry(.07,.1,4,4,1,true),W1,0,M4(0,1.8,0));for(const s of[-1,1])put(new T.OctahedronGeometry(.34,0),'#ffc65a',K.glow,M4(s*.85,2.95,0))},60,480);GR=mkGround(ST1,ST2)};
/* does a footprint touch another one? */
const corners=b=>{const c=cos(b.ry),s=sin(b.ry);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.x+u*b.hx*c+v*b.hz*s,b.z-u*b.hx*s+v*b.hz*c])};
const hits=(a,b)=>{if(hypot(a.x-b.x,a.z-b.z)>hypot(a.hx,a.hz)+hypot(b.hx,b.hz))return false;const A=corners(a),B=corners(b);for(const r of[a.ry,b.ry])for(const[u,v]of[[cos(r),-sin(r)],[sin(r),cos(r)]]){const p=A.map(q=>q[0]*u+q[1]*v),q=B.map(q=>q[0]*u+q[1]*v);if(max(...p)<min(...q)||max(...q)<min(...p))return false}return true};
export const taken=(x,z,ry,hx,hz)=>{const b={x,z,ry,hx,hz};return BOX.some(o=>hits(b,o))},claim=(x,z,ry,hx,hz)=>BOX.push({x,z,ry,hx,hz});
export const clearAt=(x,z,r)=>!taken(x,z,0,r,r);
/* houses whose walls stand well inside their roof: width and length of the stone under them */
const FOOT={4:[7.6,13.4],8:[6.4,11.4],10:[5.6,5.6],11:[8.7,10.7],16:[9.0,11.0]};
/* set a house. ry: where its door looks. Gives false when it does not fit there */
export const house=(i,x,z,ry,force)=>{const v=HV[i],a=v.o.shed===1?2.6:0,b=v.o.shed===-1?2.6:0,cx=(a-b)/2,hx=v.w/2+.4+(a+b)/2,hz=v.l/2+.5,c=cos(ry),s=sin(ry),X=x+cx*c,Z=z-cx*s,g=GR.seat(X,Z,ry,hx,hz,-cx);if(!g)return false;if(!force){if(taken(X,Z,ry,hx+1.1,hz+1.4))return false;
  if(hypot(X-ARRIVE.x,Z-ARRIVE.z)<52)return false;for(const[p,q]of[...corners({x:X,z:Z,ry,hx:hx+.6,hz:hz+.4}),[X,Z],[x+s*(hz+1),z+c*(hz+1)]]){if(river(p,q)[0]<5||fjord(p,q)>-13||runD(p,q)[0]<9||pathD(p,q)[0]<6||lakeE(p,q)<1.13)return false}for(const[p,q]of[...corners({x:X,z:Z,ry,hx:hx+.3,hz:hz+.3}),[X,Z],[X+c*hx,Z-s*hx],[X-c*hx,Z+s*hx],[X+s*hz*.5,Z+c*hz*.5],[X-s*hz,Z-c*hz]])if(paved(p,q)<.25)return false}
 const y=g.f-.18;{const o={...g,f:y,steps:max(0,Math.round((y-g.F)/.3)-1)},b=FOOT[i];GR.settle({...o,mn:b?99:o.mn},X,Z,ry,hx-.1,hz-.1,-cx,1.6,false);if(b)GR.settle({...o,steps:0},x,z,ry,b[0]/2,b[1]/2,0,1.6,false)};place(v,x,y,z,ry,1);claim(X,Z,ry,hx+.2,hz+.9);
 if(v.o.smoke){const[p,q]=v.o.smoke;SMOKES.push([x+p*c+q*s,y+v.o.top,z-p*s+q*c])}
 return true};
/* ---- which house comes next ---- of the designs that suit a quarter, one that has not been used near by. set: letters of the quarters, see homes.js */
const USED=[];const fits=set=>DESIGNS.flatMap((d,i)=>[...set].some(c=>d.set.includes(c))?[i]:[]);
const next=(set,x,z,big=99)=>{let L=fits(set).filter(i=>HV[i].w<big).map(i=>{let near=400,n=0;for(const u of USED)if(u[0]===i){n++;near=min(near,hypot(u[1]-x,u[2]-z))}return[i,near-n*9+rnd()*50]});L.sort((a,b)=>b[1]-a[1]);return L[0][0]};
const built=(i,x,z,ry,force)=>house(i,x,z,ry,force)&&USED.push([i,x,z,ry]);
/* along a street: both sides, doors to the street. gap: metres of garden between two houses, at most */
const line=([x0,z0,x1,z1,w],set,gap)=>{const L=hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;for(const s of[-1,1]){let t=rr(3,gap);while(t<L-4){const nx=-dz*s,nz=dx*s;let ok=false;for(let k=0;k<3&&!ok;k++){const i=next(set,x0+dx*t+nx*9,z0+dz*t+nz*9),v=HV[i],q=v.w+(v.o.shed?2.6:0),d=w+v.l/2+2.8+rr(0,3.6),x=x0+dx*(t+q/2)+nx*d,z=z0+dz*(t+q/2)+nz*d;if(built(i,x,z,atan2(-nx,-nz)+rr(-.16,.16))){ok=true;t+=q+rr(3,gap)}}if(!ok)t+=4}}};

export const town=()=>{USED.length=0;if(import.meta.env.DEV)globalThis.HOMES=USED;
 /* round the market first, as in the picture */
 for(const[i,x,z,ry]of[[7,98,-22,-.62],[16,14,-24,.55],[4,16,32,1.25],[13,0,16,1.45],[14,100,33,-1.35],[12,113,12,-1.45],[3,38,-34,.12],[18,85,-34,-.2]])built(i,x,z,ry);
 /* on the terrace under the hall: six proud houses, with air between them */
 for(const[i,x,z,ry]of[[2,-14,-63,.25],[13,8,-60,.12],[5,35,-63,0],[14,91,-63,0],[4,114,-65,-.14],[3,136,-71,-.3]])built(i,x,z,ry);
 STREETS.forEach((s,i)=>{if(i<1||i===5||i===6)return;const x=(s[0]+s[2])/2,z=(s[1]+s[3])/2;if(z>110||z<-262)return;/* the harbour and the old town stand closest, the farms far apart */
  if(z>-34&&x>-150&&x<210)line(s,'tq',21);else if(z<-160)line(s,'t',34);else line(s,'c',58)});
 /* a few farms and cottages further out */
 for(let i=0,n=0;i<700&&n<9;i++){const x=rr(-430,430),z=rr(-250,96),p=paved(x,z);if(p<14)continue;if(hypot(x/440,(z+90)/250)>1||USED.some(u=>hypot(u[1]-x,u[2]-z)<34))continue;if(built(next('c',x,z),x,z,rr(-.7,.7)+(x<0?.35:-.35)))n++}};
/* lamps at the side of the streets, never on them */
export const lampAt=(x,z,ry,two)=>{const y=H(x,z);place(two?LAMP2:LAMP1,x,y,z,ry,1);const c=cos(ry),s=sin(ry);for(const e of two?[-1,1]:[1])lamps.push(V(x+e*.85*c,y+2.95,z-e*.85*s))};
export const streetLamps=()=>{const list=[];for(const[x0,z0,x1,z1,w]of STREETS){const L=hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;let s=1;for(let t=8;t<L-3;t+=19){s=-s;const x=x0+dx*t-dz*s*(w+.8),z=z0+dz*t+dx*s*(w+.8);if(paved(x,z)<.45||river(x,z)[0]<3.5||fjord(x,z)>-11||!clearAt(x,z,.7)||list.some(q=>hypot(q[0]-x,q[1]-z)<12))continue;/* the arm reaches over the street */lampAt(x,z,atan2(-dx*s,-dz*s)*1+0*PI,false);list.push([x,z])}}};
/* small things beside the houses: wood, barrels, sledges, fences */
export const yards=()=>{const wood=mkVar(()=>firewood(0,0,0,0,5),null,170,170),two=mkVar(()=>{barrel(0,0,0);barrel(.95,0,.25,.9);crate(.3,0,1.05,.9,.4)},null,160,160),cr=mkVar(()=>{crate(0,0,0,1,.1);crate(1.05,0,.1,.9,-.2);crate(.4,.72,0,.8,.5)},null,160,160),sled=mkVar(()=>sledge(),null,170,170),well=mkVar(()=>{put(lathe([[1.1,-1],[1.15,.8],[1.25,.95],[.95,.95],[.9,.3],[.9,-.4]],12,1),ST2,K.stone);for(const s of[-1,1])box(W3,K.wood,s*1.05,1.4,0,.16,2.6,.16);put(new T.CylinderGeometry(.1,.1,2.4,6).rotateZ(PI/2),W2,K.wood,M4(0,2.0,0));roof(.95,2.35,.9,-1.5,1.5,{snow:'all',cross:.3,bw:.16});box(W2,K.wood,0,1.1,0,.4,.4,.4)},null,190,190),rack=mkVar(()=>{for(const s of[-1,1]){box(W2,K.wood,s*1.9,1.0,0,.13,2.6,.13);box(W2,K.wood,s*1.9,1.0,.45,.11,2.3,.11,0,-.35)}box(W3,K.wood,0,2.15,0,4.2,.11,.11);for(let i=0;i<8;i++)soft(()=>put(lathe([[0,0],[.13,.16],[.10,.5],[.03,.72],[.12,.86],[0,.84]],6),'#8fa3b4',K.plain,M4(-1.6+i*.46,1.28,0,[1,1,.4])))},null,150,150);
 const B=BOX.slice();for(const b of B){if(b.hx>9||rnd()<.12)continue;for(const e of[-1,1]){if(rnd()<.38)continue;const c=cos(b.ry),s=sin(b.ry),u=e*(b.hx+rr(.75,1.0)),v=rr(-.5,.5)*b.hz,x=b.x+u*c+v*s,z=b.z-u*s+v*c;if(paved(x,z)<1.9||!clearAt(x,z,.35)||fjord(x,z)>-12||river(x,z)[0]<3||abs(H(x+1,z)-H(x-1,z))>.8||abs(H(x,z+1)-H(x,z-1))>.8)continue;const q=pick([wood,wood,two,cr,sled]);place(q,x,H(x,z)-.03,z,b.ry+(q===wood?e*PI/2:rr(-.4,.4)),1);claim(x,z,b.ry,1.2,1.2)}}
 const spot=(v,n,r,x0,x1,z0,z1)=>{let k=0;for(let i=0;i<900&&k<n;i++){const x=rr(x0,x1),z=rr(z0,z1),p=paved(x,z);if(p<2.2||p>12||!clearAt(x,z,r)||fjord(x,z)>-12||river(x,z)[0]<4||abs(H(x+1.5,z)-H(x-1.5,z))>.7||abs(H(x,z+1.5)-H(x,z-1.5))>.7)continue;place(v,x,H(x,z),z,rnd()*6,1);claim(x,z,0,r,r);k++}};spot(well,8,1.8,-330,330,-240,60);spot(rack,5,2.3,-85,0,22,46);spot(rack,5,2.3,112,200,10,46)};
/* a sledge of bent wood, its nose to +z */
export const sledge=(long=2.1)=>{for(const s of[-1,1]){limb(W4,K.wood,[V(s*.36,.06,-long/2),V(s*.36,.05,long*.3),V(s*.36,.16,long*.48),V(s*.36,.62,long*.58)],[.05,.05,.05,.04],10,5,0);for(const z of[-.36,.05,.3])box(W2,K.wood,s*.36,.24,z*long,.07,.36,.07)}for(let i=0;i<5;i++)box(W3,K.board,(i-2)*.18,.44,-long*.06,.16,.06,long*.88);box(W2,K.wood,0,.40,.32*long,.86,.07,.09);box(W2,K.wood,0,.40,-.38*long,.86,.07,.09);put(new T.CylinderGeometry(.05,.05,.86,6).rotateZ(PI/2),W2,K.wood,M4(0,.62,long*.58))};
