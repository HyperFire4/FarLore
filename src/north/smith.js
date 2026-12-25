/* The Great Forge: a hall of dark stone against the rock by the river. Its wheel turns in the icy water and lifts the great hammer inside */
import * as T3 from 'three';
import {K,TAU,W0,W1,W2,W3,W4,CARVE,SH,ST1,ST2,ST3,SNOW,WARM,GOLD,RED,BLUE,CREAM,slab,band,carved,extrude,cap,drift,side,roof,prow,window_,barrel,crate,sack,shield,banner,lantern,limb,
 V,T,C,M4,put,box,cyl,lathe,at,soft,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from './kit.js';
import {chunk} from '../world/blocks.js';
import {buildGeo} from '../world/instancing.js';
import {S,mat,inkM} from '../world/ink.js';
import {ST} from '../world/state.js';
import {FORGE,H} from './land.js';
import {claim,SMOKES,lampAt} from './houses.js';
import {fire,lampHere} from './civic.js';
import {tri} from './hall.js';

/* where sparks fly up: x, y, z, how wide, how high */
export const SPARKS=[];
const spark=(x,y,z,r,h)=>{const v=V(x,y,z).applyMatrix4(ST.base);SPARKS.push([v.x,v.y,v.z,r,h])};
const D1='#4d525f',D2='#5a606e',D3='#3f434f',IRON='#33343f',COAL='#23222a';
/* a part that moves by itself */
export const mover=f=>{const[g,h]=buildGeo(f),o=new T3.Group(),a=new T3.Mesh(g,mat),b=new T3.Mesh(h,inkM);a.castShadow=a.receiveShadow=true;o.add(a,b);S.add(o);return o};
let wheel,hammer,cam;const X0=FORGE.x+5,Y0=FORGE.y,Z0=FORGE.z-2.5,WH={x:-116.2,y:10.7,r:7.3},SX=9.2,HM=[7.0,4.1,-3.2];
/* a great axe: its shaft stands on the origin */
const axe=(x,y,z,s,ry=0,rz=0)=>{const m=M4(x,y,z,[s,s,s],[0,ry,rz]),q=(g,c,k,n)=>put(g,c,k,m.clone().multiply(n));q(new T.CylinderGeometry(.05,.06,2.3,6),W3,K.wood,M4(0,1.15,0));const P=[[.04,.28],[.34,.52],[.62,.60],[.70,.22],[.70,-.12],[.60,-.52],[.32,-.22],[.04,-.10]];for(const e of[1])extrude(P,.09,'#aab2c0',K.plain,m.clone().multiply(M4(0,1.85,0)),.02);q(new T.BoxGeometry(.2,.44,.2),IRON,K.plain,M4(0,1.93,0))};
const anvil=(x,y,z,s,ry=0)=>at(x,y,z,ry,()=>{put(new T.CylinderGeometry(1.05,1.15,1.0,10),W1,K.wood,M4(0,.5,0));for(const h of[.2,.8])put(new T.TorusGeometry(1.1,.06,5,18).rotateX(PI/2),IRON,K.plain,M4(0,h,0));box(IRON,K.plain,0,1.12,0,1.5,.26,.95);box(IRON,K.plain,0,1.45,0,.85,.5,.6);box('#565a68',K.plain,0,1.86,0,2.0,.42,.85);put(new T.ConeGeometry(.36,1.35,8).rotateZ(PI/2),'#565a68',K.plain,M4(-1.6,1.90,0,[1,.9,1]));box('#6d7282',K.plain,0,2.09,0,1.96,.06,.8);box('#ff9a30',K.glow,.1,2.17,0,1.1,.12,.18)},s);
/* a furnace: a dome of stone with a glowing mouth, and a chimney that goes up through the roof */
const furnace=(x,z,s,top)=>{const R=2.7*s;at(x,0,z,0,()=>{put(lathe([[R+.35,0],[R+.35,.7],[R,.75],[R*.97,2.2*s],[R*.8,3.6*s],[R*.52,4.7*s],[R*.42,5.2*s],[0,5.2*s]],10,1),D2,K.stone);put(new T.TorusGeometry(R*.98,.16,6,20).rotateX(PI/2),IRON,K.plain,M4(0,2.4*s,0));
  /* the mouth */const w=1.35*s,h=2.1*s,sh=(a)=>{const q=new T.Shape();q.moveTo(-a,0);q.lineTo(a,0);q.lineTo(a,h*.55);q.absarc(0,h*.55,a,0,PI);return q},f=sh(w+.42);f.holes.push(sh(w));put(new T.ExtrudeGeometry(f,{depth:.7,bevelEnabled:false,curveSegments:8}),D3,K.stone,M4(0,.75,R-.32));put(new T.ExtrudeGeometry(sh(w),{depth:.3,bevelEnabled:false,curveSegments:8}),'#ff7a1a',K.glow,M4(0,.75,R-.42));put(new T.ShapeGeometry(sh(w*.62),8),'#ffd257',K.glow,M4(0,.80,R-.10));box(D1,K.stone,0,.62,R+.45,w*2+1.4,.30,1.3);for(let i=0;i<9;i++)put(new T.DodecahedronGeometry(.2+.07*(i%3),0),i%3?COAL:'#ff8a2a',i%3?K.plain:K.glow,M4((i-4)*w*.24,.86,R+.42+.2*sin(i*2),[1,.7,1]));
  fire(0,.85,R+.05,1.25*s,1.35);for(const[a,c]of[[3.4*s,'#6b4a40'],[2.3*s,'#a5613a']])soft(()=>put(new T.CircleGeometry(a,20,0,PI).rotateX(-PI/2).rotateY(PI),c,K.plain,M4(0,.135+(a<3*s?.012:0),R+.3)));spark(0,2.2*s,R+.5,.9,4.5);lampHere(0,2.4,R+2);
  /* chimney */const cy=5.0*s;box(D1,K.stone,0,(cy+top)/2,0,2.5*s,top-cy,2.5*s);for(const q of[.45,.8])box(D3,K.stone,0,mix(cy,top,q),0,2.5*s+.3,.5,2.5*s+.3);box(D3,K.stone,0,top+.2,0,2.5*s+.7,.7,2.5*s+.7);box(COAL,K.plain,0,top+.57,0,1.5*s,.06,1.5*s);for(const e of[-1,1])cap(e*(1.25*s+.12),top+.54,0,.5,2.5*s+.5,.16)});const v=V(x,top+.7,z).applyMatrix4(ST.base);SMOKES.push([v.x,v.y,v.z,2.1*s])};
/* a rack of shields and axes, along x, looking to +z */
const rack=(n,seed=0)=>{const L=n*1.25+.5;for(const s of[-1,1]){box(W2,K.wood,s*L/2,1.45,0,.18,2.9,.18);box(W1,K.wood,s*L/2,.06,0,.24,.14,1.3)}for(const h of[.7,1.6,2.7])box(W3,K.wood,0,h,0,L,.14,.16);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*1.25;(i+seed)%2?axe(x,.12,.17,1.12,PI*(i%4>1?1:0)):shield(x,1.85,.16,.56,[RED,BLUE,GOLD,W2][(i+seed)%4],CREAM)}};

export const greatForge=()=>{const HERE=(f,d=1500)=>chunk(()=>at(X0,Y0,Z0,0,f),d);SPARKS.length=0;claim(X0,Z0,0,14.5,13);claim(X0-2,Z0+17,0,13,6);
 const W=13,D=11,h=7.6;/* half width, half depth, height of the eaves */
 HERE(()=>{box(D3,K.stone,0,-2.2,.5,W*2+1.6,4.5,D*2+2.6);box(D2,K.stone,0,.06,.4,W*2+1.0,.12,D*2+2.0);
  /* walls: the back leans on the rock, the front is open */
  const course=(w,x,z,ry,n,H0)=>at(x,0,z,ry,()=>{let y=0;const hs=[1.5,1.3,1.35,1.2,1.2,1.1];hs.forEach((e,j)=>{if(y>=H0-.05)return;const g=min(e,H0-y),k=n-(j%2);for(let i=0;i<k;i++)box([D1,D2,D3][(i*2+j)%3],K.stone,-w/2+(i+.5)*w/k,y+g/2,0,w/k-.04,g-.04,1.3+(j<1?.5:0));y+=g})});
  course(W*2,0,-D+.4,0,8,h);course(D*2-1.2,-W+.4,0,PI/2,7,h);course(D*2-1.2,W-.4,0,PI/2,7,h);
  box(D1,K.stone,0,h/2,-D+.4,W*2-.4,h-.1,1.0);for(const s of[-1,1])box(D1,K.stone,s*(W-.4),h/2,0,1.0,h-.1,D*2-1.4);
  /* six great posts carry the front */for(const x of[-W+.4,-7.6,-2.7,2.7,7.6,W-.4]){carved(W3,x,0,D-.3,.55,h-.4,12);put(lathe([[1.0,0],[1.0,.6],[.7,.9],[.6,.9]],10,1),D3,K.stone,M4(x,.1,D-.3));for(const s of[-1,1])if(abs(x+s*1.4)<W-.3)limb(W2,K.wood,[V(x+s*.35,h-2.3,D-.3),V(x+s*1.2,h-1.0,D-.3),V(x+s*2.1,h-.35,D-.3)],[.2,.2,.18],5,6,0)}
  for(const z of[D-.3,-D+.4]){box(W2,K.wood,0,h,z,W*2+.8,.7,.8);box(W3,K.wood,0,h+.5,z,W*2+.4,.3,.6)}band(W4,0,h+.05,D+.16,W*2,.62,.12);for(const s of[-1,1])box(W2,K.wood,s*(W-.4),h,0,.8,.7,D*2);
  /* the frames under the roof */for(const x of[-7.6,-2.7,2.7,7.6]){box(W2,K.wood,x,h+.2,0,.6,.6,D*2-.4);box(W2,K.wood,x,h+3.4,0,.44,6.2,.44);for(const s of[-1,1])limb(W2,K.wood,[V(x,h+.6,s*6.4),V(x,h+2.9,s*3.0),V(x,h+4.4,s*.2)],[.22,.22,.22],4,6,0)}});
 HERE(()=>{at(0,0,0,PI/2,()=>{roof(D+1.6,h+.5,8.4,-W-1.3,W+1.3,{t:.34,snow:'low',c:'#5b4334',cross:1.2,bw:.5,dragon:1.7,gold:true,step:2,wood:W3});for(const s of[-1,1]){tri(D+.4,h+.5,7.8,s*(W-.25),W1,1);tri(D+.4,h+.5,7.8,s*(W-.35),W1,-1);for(const q of[-4.4,0,4.4])box(W3,K.wood,q,h+3.3-abs(q)*.2,s*(W-.15),.34,5.2-abs(q)*.55,.34);box(W3,K.wood,0,h+3.0,s*(W-.12),14,.36,.36);for(const q of[-2.2,2.2])window_(q,h+1.8,s*(W-.2),1.2,1.4,s>0?0:PI)}
   /* a second small roof lets the smoke out */for(const s of[-1,1]){for(const z of[-5,-1.7,1.7,5])box(W2,K.wood,s*1.7,h+8.6,z,.26,3.0,.26);for(let i=0;i<3;i++)box(W3,K.board,s*1.75,h+7.9+i*.55,0,.10,.34,10.6,0,0,s*.5)}roof(2.6,h+9.2,1.9,-5.9,5.9,{snow:'all',c:'#5b4334',cross:.6,bw:.28})})},2200);
 HERE(()=>{furnace(-7.4,-6.2,1.42,h+18);furnace(1.7,-6.5,1.28,h+15)},2200);
 HERE(()=>{/* anvils, the trough, coal, racks */
  anvil(-6.6,.12,1.2,1.5,.35);anvil(1.2,.12,1.6,1.25,-.5);anvil(-2.6,.12,6.0,1.05,.1);spark(-6.6,3.6,1.2,.5,2.6);spark(1.2,3.1,1.6,.4,2.2);
  at(-2.6,.12,-1.2,0,()=>{for(const s of[-1,1]){slab(W2,K.board,0,.55,s*.62,3.4,1.0,.16);box(W2,K.board,s*1.7,.55,0,.16,1.0,1.4)}box('#2f6f92',K.plain,0,.86,0,3.3,.06,1.2);for(const s of[-1,1])box(IRON,K.plain,s*.9,.55,0,.12,1.06,1.46)});
  for(const[x,z,n]of[[-10.6,-2,17],[9.0,8.2,9]])for(let i=0;i<n;i++)put(new T.DodecahedronGeometry(.42,0),i%5?COAL:'#34323c',K.plain,M4(x+sin(i*2.4)*(.25+i*.075),.34+max(0,.9-i*1.2/n),z+cos(i*2.4)*(.25+i*.075),[1,.8,1],[i,i*2,0]));
  at(-W+1.35,.12,4.6,PI/2,()=>rack(6));at(W-1.35,.12,3.0,-PI/2,()=>rack(4,1));at(-W+1.07,3.6,-2.6,PI/2,()=>{for(let i=0;i<4;i++)shield((i-1.5)*1.9,1.0,0,.8,[RED,BLUE,GOLD,W2][i],CREAM)});
  /* the bellows, with a lever */at(-11.0,.12,-6.8,PI/2-.5,()=>{box(W1,K.wood,0,.5,0,1.5,1.0,1.8);extrude([[-1.5,0],[1.3,.25],[1.3,.5],[-1.5,1.6]],1.5,'#7a4a33',K.wood,M4(0,1.0,0));cyl(IRON,K.plain,1.7,1.45,0,.14,.14,.01,6);limb(IRON,K.plain,[V(1.2,1.4,0),V(2.0,1.4,0),V(2.7,1.3,0)],[.2,.14,.10],4,7,0);limb(W3,K.wood,[V(-1.4,2.5,0),V(0,2.9,0),V(1.6,3.3,0)],[.1,.1,.08],4,6,0);box(W2,K.wood,-1.4,1.9,0,.18,1.4,.5)});
  /* tools on the back wall */for(let i=0;i<5;i++){const x=6.2+i*1.15;box(IRON,K.plain,x,3.9,-D+1.22,.12,1.9,.1);i%2?put(new T.TorusGeometry(.24,.07,5,12),IRON,K.plain,M4(x,2.8,-D+1.22)):box('#565a68',K.plain,x,3.0,-D+1.28,.5,.34,.3)}box(W3,K.wood,8.5,4.8,-D+1.2,6.2,.2,.24);
  barrel(5.2,.12,8.6,1.1,false);barrel(6.3,.12,9.0,.95,false);for(let i=0;i<6;i++)box('#8f96a6',K.plain,-10.6+(i%3)*.5,.25+(i>2?.22:0),-.2+.0*i+8.6,.36,.2,2.6);for(const x of[-5.2,0,5.2]){box('#2b2a31',K.plain,x,h-.9,D-.3,.06,1.4,.06);lantern(x,h-2.0,D-.3,1.6);lampHere(x,h-2.3,D+.4)}banner(-10.1,h-.8,D+.1,1.7,3.6,RED,0,0);banner(10.1,h-.8,D+.1,1.7,3.6,BLUE,0,1)},700);
 /* the hammer's frame: a beam on two posts, and the anvil below its head */
 HERE(()=>{for(const s of[-1,1]){box(W1,K.wood,HM[0]+.4,2.2,HM[2]+3.2+s*.85,.5,4.4,.5);box(W1,K.wood,HM[0]+.4,.25,HM[2]+3.2+s*.85,1.8,.4,.5)}box(W1,K.wood,HM[0]+.4,4.45,HM[2]+3.2,.6,.4,2.4);put(new T.CylinderGeometry(.16,.16,2.2,8).rotateX(PI/2),IRON,K.plain,M4(HM[0]+.4,3.2,HM[2]+3.2));
  put(new T.CylinderGeometry(1.0,1.15,1.1,10),D3,K.stone,M4(HM[0]-3.4,.6,HM[2]+3.2));box('#565a68',K.plain,HM[0]-3.4,1.4,HM[2]+3.2,1.3,.6,1.3);box('#ff9a30',K.glow,HM[0]-3.4,1.76,HM[2]+3.2,.7,.14,.4);
  /* the bearing in the wall */box(D3,K.stone,W-.2,WH.y-Y0,0,1.6,1.8,1.8)},700);spark2();
 /* outside: the trestle of the shaft, in the water and on the bank */
 chunk(()=>{for(const x of[WH.x+2.3,WH.x-2.4]){for(const s of[-1,1])limb(W1,K.wood,[V(x,-1,Z0+s*2.6),V(x,WH.y+.1,Z0+s*.45)],[.34,.30],3,7,0);box(W1,K.wood,x,WH.y-.42,Z0,.55,.5,1.7);box(W1,K.wood,x,6.6,Z0,.36,.36,3.4)}},1500);
 /* the yard before it */
 chunk(()=>at(X0-1,0,Z0+D+6,0,()=>{const g=(x,z)=>H(X0-1+x,Z0+D+6+z);at(-12.5,g(-12.5,2),2,.5,()=>rack(5,1));at(9.5,g(9.5,1.6),1.6,-.35,()=>rack(5));at(-9.8,g(-9.8,7.6),7.6,.9,()=>{for(let i=0;i<7;i++)put(new T.CylinderGeometry(.3,.33,4.6,8).rotateX(PI/2),i%2?W2:W3,K.wood,M4((i%4)*.62-.9+(i>3?.31:0),.32+(i>3?.54:0),0));cap(0,1.12,0,1.8,4.2,.2)});at(12.6,g(12.6,6.4),6.4,.2,()=>{crate(0,0,0,1.2,.1);crate(1.3,0,.2,1,-.2);crate(.4,.86,0,.9,.4);barrel(-1.3,0,.3,1.1)});
  for(const x of[-5.6,3.6]){const y=g(x,-3);box(D3,K.stone,x,y+.2,-3,1.7,1.5,1.7);cyl(IRON,K.plain,x,y+1.35,-3,.8,.45,.8,10);fire(x,y+1.6,-3,1.3,1.4)}}),700);
 for(const s of[-1,1])lampAt(X0-1.5+s*10.5,Z0+D+13,s>0?PI/2:0,true);
 /* ---- what moves ---- */
 wheel=mover(()=>{const R=WH.r,n=20;for(const s of[-1,1]){for(const r of[R-.25,R*.62])put(new T.TorusGeometry(r,.22,6,n*2).rotateY(PI/2),W2,K.wood,M4(s*1.2,0,0));for(let i=0;i<8;i++){const a=i*TAU/8;box(W3,K.wood,s*1.2,cos(a)*(R-.3)/2,sin(a)*(R-.3)/2,.24,R-.3,.3,0,a)}}for(let i=0;i<n;i++){const a=i*TAU/n;slab(W1,K.board,0,cos(a)*(R-.15),sin(a)*(R-.15),2.6,1.3,.12,0,a,0,false);box(SNOW,K.cover,0,cos(a)*(R-.45),sin(a)*(R-.45)+.0,1.8,.10,.22,0,a)}put(new T.CylinderGeometry(.62,.62,3.2,10).rotateZ(PI/2),IRON,K.plain);const L=WH.x-(X0+SX);put(new T.CylinderGeometry(.36,.36,L+3.0,10).rotateZ(PI/2),W2,K.wood,M4(-L/2+1.4,0,0));
  /* the cams that lift the hammer */put(new T.CylinderGeometry(.9,.9,.7,12).rotateZ(PI/2),W1,K.wood,M4(-L+.2,0,0));for(let i=0;i<3;i++){const a=i*TAU/3;box(IRON,K.plain,-L+.2,cos(a)*1.1,sin(a)*1.1,.5,.8,.34,0,a)}});wheel.position.set(WH.x,WH.y,Z0);
 hammer=mover(()=>{box(W2,K.wood,-.9,0,0,6.6,.46,.5);box(IRON,K.plain,-3.9,-.35,0,1.1,1.5,1.1);box('#565a68',K.plain,-3.9,-1.05,0,.9,.4,.9);for(const x of[-2.6,-.4,1.6])box(IRON,K.plain,x,0,0,.24,.56,.6)});hammer.position.set(X0+HM[0]+.4,Y0+3.2,Z0+HM[2]+3.2)};
const spark2=()=>SPARKS.push([X0+HM[0]-3.4,Y0+2.0,Z0+HM[2]+3.2,.5,2.0]);
/* the wheel turns with the river, and three times each turn the hammer goes up and falls */
export const turnWheel=t=>{if(!wheel)return;const a=t*.42;wheel.rotation.x=-a;const u=(a*3/TAU)%1,k=u<.82?ss(0,.82,u):1-((u-.82)/.10)**2;hammer.rotation.z=-.05-.30*max(0,k)};
