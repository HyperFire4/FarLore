/* The Great Lake: water, the long stone bridge, the island with the moon pavilion, the lakeside village, boats */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,sqrt,atan2,mix,ss,rnd,rr,pick,V,calm} from '../world/palette.js';
import {H} from '../world/land.js';
import {LAKE,ISLE,VILLAGE,lakeD,shore} from '../world/wild.js';
import {S,mat} from '../world/ink.js';
import {ST} from '../world/state.js';
import {C,M4,tag,put,box,cyl,lathe,tube,at,soft,dome,roof,clump} from '../world/kit.js';
import {chunk,WD,win} from '../world/blocks.js';
import {lamps} from '../world/solids.js';
import {place,HV,TV,putLamp} from '../world/instancing.js';
import {flock,plant} from './flock.js';
import {limb,puff,stone,glow} from './shapes.js';
import {TAU,boulder,shiny,reserve} from './flora.js';

/* =============== WATER =============== */
{const A=112,R=[0,.3,.5,.68,.8,.88,.93,.965,.99,1.02],p=[],n=[],u=[],ix=[];for(let i=0;i<=A;i++)for(let j=0;j<R.length;j++){const[x,z]=shore(i/A*TAU),X=mix(LAKE.x,x,R[j]),Z=mix(LAKE.z,z,R[j]),d=lakeD(X,Z)[0];p.push(X,LAKE.y,Z);n.push(0,1,0);u.push(ss(-24,.6,d),0);if(i<A&&j<R.length-1){const k=i*R.length+j,l=k+R.length;ix.push(k,l,k+1,k+1,l,l+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);tag(g,C('#2a90d8'),23);const m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m)}

/* =============== STONE BRIDGE =============== */
/* the landing stages of the village: x, where they begin, how long, whether a hut stands at the end. And the stone bridge, for those who walk there */
export const DOCKS=[];export const stoneY=z=>deckY((z-Z0)/BL),STONES=()=>[Z0,Z1];
const Z0=(()=>{let z=120;while(H(0,z)>LAKE.y+2.4&&z<200)z++;return z-3})(),Z1=(()=>{let z=ISLE.z-8;while(H(0,z)>LAKE.y+3.6&&z>240)z--;return z+4})(),BL=Z1-Z0,yA=H(0,Z0),yB=H(0,Z1),deckY=t=>mix(yA,yB,t)+.15+7.4*sin(t*PI);
const STONE='#cfd6cf',STONE2='#b3bfbd',NA=6,HW=3.7;
chunk(()=>{const n=60;for(let i=0;i<n;i++){const t=(i+.5)/n,z=mix(Z0,Z1,t),y=deckY(t),sl=Math.atan((deckY(t+.004)-deckY(t-.004))/(BL*.008));box(i%2?STONE:'#c4ccc6',11,0,y-.35,z,HW*2+.4,.7,BL/n*1.03+.05,0,-sl);for(const s of[-1,1]){box(STONE2,2,s*HW,y+.42,z,.5,.95,BL/n*1.03+.05,0,-sl);box(STONE,0,s*HW,y+.98,z,.74,.2,BL/n*1.03+.05,0,-sl)}}
 /* arches: one wall on each side, with round openings, and the vault between them */
 for(const s of[-1,1]){const sh=new T.Shape(),N=40;sh.moveTo(0,LAKE.y-9);for(let i=0;i<=N;i++)sh.lineTo(i/N*BL,deckY(i/N)-.5);sh.lineTo(BL,LAKE.y-9);for(let k=NA-1;k>=0;k--){const c=(k+.5)/NA*BL,r=BL/NA/2-1.9,sp=min(deckY((k+.5)/NA)-1.5-r,LAKE.y+3.2),e=min(r,deckY((k+.5)/NA)-1.4-sp);sh.lineTo(c+r,LAKE.y-9);sh.lineTo(c+r,sp);for(let i=1;i<14;i++){const a=i/14*PI;sh.lineTo(c+cos(a)*r,sp+sin(a)*e)}sh.lineTo(c-r,sp);sh.lineTo(c-r,LAKE.y-9)}
  const g=new T.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false});put(g,STONE2,2,M4(s*HW-(s>0?.8:0),0,Z0,[1,1,1],[0,-PI/2,0]).multiply(M4(0,0,-(s>0?.8:0))))}
 for(let k=0;k<NA;k++){const c=(k+.5)/NA*BL,r=BL/NA/2-1.9,sp=min(deckY((k+.5)/NA)-1.5-r,LAKE.y+3.2),e=min(r,deckY((k+.5)/NA)-1.4-sp),g=new T.CylinderGeometry(1,1,HW*2-.6,14,1,true,-PI/2,PI).rotateZ(PI/2);put(g,'#8f9ea2',2,M4(0,sp,Z0+c,[1,e,r]));if(k){const z=Z0+k/NA*BL;for(const s of[-1,1]){put(new T.CylinderGeometry(1.7,2.1,LAKE.y+12-(LAKE.y-9)-6,6),STONE2,2,M4(s*(HW+.2),LAKE.y-1,z));put(new T.ConeGeometry(1.9,2,6),STONE,2,M4(s*(HW+.2),LAKE.y+7.4+.6,z))}}}
 for(const t of[.02,.26,.5,.74,.98])for(const s of[-1,1]){const y=deckY(t),z=mix(Z0,Z1,t),x=s*(HW+.02);cyl(STONE,2,x,y+1.4,z,.42,.5,2.2,8);put(lathe([[0,1.4],[.5,.9],[.62,.4],[.5,-.1],[0,-.3]],8),'#ffd070',22,M4(x,y+2.7,z));lamps.push(V(x,y+3,z));glow(x,y+3,z,7,'#ffc050',.7)}},1500);

/* =============== MOON PAVILION =============== */
{const{x,z}=ISLE,y=H(x,z+6);chunk(()=>at(x,y,z+8,0,()=>{put(lathe([[0,1.1],[8.6,1.1],[9,.8],[9,-3]],20),STONE,11);for(let i=0;i<4;i++)box(i%2?STONE:STONE2,2,0,.9-i*.3-.6,-9-i*.45,5,1.2,.5);for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;put(lathe([[.7,0],[.7,.4],[.46,.6],[.4,5.4],[.7,5.9],[.8,6.4]],9),'#eef2ea',2,M4(cos(a)*7,1.1,sin(a)*7))}put(new T.TorusGeometry(7,.5,8,32).rotateX(PI/2),'#8fc9cf',0,M4(0,7.7,0));roof('#2f7f9a',0,7.9,0,8.8,4.4,8);dome('#8fd6e0',0,11.6,0,2.2);
  /* a ring of moonstone */
  limb('#e8f4ff',22,Array.from({length:13},(_,i)=>{const a=-.75+i/12*(PI*1.5);return V(cos(a+.75-PI*.75)*1.75,4.4+sin(a+.75-PI*.75)*1.75,0)}),[.04,.24,.42,.5,.42,.24,.04],26,8,0);put(new T.OctahedronGeometry(.42,0),'#ffe9a8',22,M4(.35,4.4,0,[.8,1.4,.8]));put(lathe([[1.1,0],[.8,.4],[.7,.9],[1,1.2],[0,1.2]],10),STONE2,2,M4(0,1.1,0))}),900);glow(x,y+5.3,z+8,13,'#bfe4ff',.75);lamps.push(Object.assign(V(x,y+5,z+8),{c:'#a8d8ff'}));
 for(const[a,s,c]of[[.5,1.05,'#ff9ade'],[2.5,1.2,'#8ab8ff'],[4.1,.8,'#ffb0e4'],[5.5,.9,'#7fe8d8']]){const X=x+cos(a)*24,Z=z+4+sin(a)*22;plant(shiny,X,H(X,Z)-.3,Z,a,s,C(c));glow(X,H(X,Z)+10*s,Z,11,c,.45)}for(let i=0;i<26;i++){const a=i/26*TAU,r=rr(35,44),X=x+cos(a)*r,Z=z+sin(a)*r;if(abs(X-x)<7&&Z<z)continue;plant(pick(boulder),X,H(X,Z)-.3,Z,rnd()*6,rr(.8,2))}}

/* =============== LAKESIDE VILLAGE =============== */
{const{x,z}=VILLAGE,home=(X,Z,ry,v,s=1.05)=>{const c=cos(ry),n=sin(ry),h=[[0,0],[3,3],[-3,3],[3,-3],[-3,-3]].map(([a,b])=>H(X+a*c+b*n,Z-a*n+b*c));place(HV[v],X,max(...h)-.35,Z,ry,s);reserve(X,Z,13)};
 [[-58,-24,.2,2],[-44,-26,-.1,5],[-27,-24,.15,3],[-10,-26,0,8],[8,-25,-.1,1],[25,-23,-.25,6],[42,-19,-.3,10],[-36,-42,.1,7],[-2,-44,0,11],[32,-41,-.2,4],[54,-32,-.5,0]].forEach(([a,b,r,v])=>home(x+a,z+b,r,v));
 for(const[a,b,s,i]of[[-20,-46,1.05,3],[70,-24,.95,1]]){place(TV[i],x+a,H(x+a,z+b)+.2,z+b,0,s);reserve(x+a,z+b,6)}
 for(const a of[-60,-40,-20,0,20,40,60])for(const s of[-9.5])putLamp(x+a+4,z+s);
 /* docks, and houses on stilts at their ends */
 const lw=LAKE.y,dock=(X,Zs,L,w=1.5)=>{const n=Math.round(L/.9);for(let i=0;i<n;i++)box(i%3?'#b98652':'#a37243',3,X+rr(-.05,.05),lw+1.1,Zs+(i+.5)*L/n,w*2,.2,L/n*.9);for(let i=0;i<=L/5;i++)for(const s of[-1,1])cyl(WD,3,X+s*(w-.1),lw-2.6,Zs+i*5,.2,.24,8.4+(i%2?0:.9),7)};
 const land=X=>{let Z=z-10;while(H(X,Z)>lw+1.25&&Z<z+60)Z+=.5;return Z-1.5};
 for(const[a,L,hut,v]of[[-46,24,1,0],[-14,32,0],[20,26,1,6],[52,22,0]]){const X=x+a,Zs=land(X);DOCKS.push([X,Zs,L,hut]);chunk(()=>{dock(X,Zs,L);const E=Zs+L;if(hut){for(let i=0;i<9;i++)box(i%2?'#b98652':'#a37243',3,X,lw+1.1,E+.5+i*1.1,10.6,.22,1);for(const u of[-4.6,0,4.6])for(const w of[1,5,9])cyl(WD,3,X+u,lw-3,E+w,.26,.3,8.2,7)}else{dockEnd(X,E,lw)}cyl(WD,3,X+1.3,lw+2.3,E-.3,.12,.14,2.6,6);put(new T.SphereGeometry(.3,8,6),'#ffc94a',5,M4(X+1.3,lw+3.7,E-.3))},600);lamps.push(V(X+1.3,lw+3.7,Zs+L-.3));glow(X+1.3,lw+3.7,Zs+L-.3,5,'#ffb840',.6);if(hut)place(HV[v],X,lw+.75,Zs+L+5,PI,.92)}
 function dockEnd(X,E,lw){for(let i=0;i<4;i++)box('#b98652',3,X,lw+1.1,E+.45+i*.95,7,.22,.9);for(const u of[-3.2,3.2])for(const w of[.4,3.6])cyl(WD,3,X+u,lw-2.4,E+w,.22,.26,8.4,7);put(lathe([[.42,0],[.52,.35],[.52,.65],[.42,1],[0,1]],9),WD,3,M4(X-2.4,lw+1.2,E+2.6));box('#a9632f',3,X+2.3,lw+1.6,E+2.8,.9,.8,.9)}
 /* nets drying and flags */
 chunk(()=>{for(const[a,b]of[[-30,-6],[4,-5],[38,-3]]){const X=x+a,Z=z+b,y=H(X,Z);for(const s of[-2.4,2.4])cyl(WD,3,X+s,y+1.3,Z,.11,.14,3.2,6);for(let i=0;i<7;i++)tube('#d9c9a0',0,[V(X-2.4+i*.8,y+2.6-.3*sin(i/6*PI),Z),V(X-2.4+i*.8,y+.7,Z+.2)],.025,.025,1,3);for(let i=0;i<4;i++)tube('#d9c9a0',0,[V(X-2.4,y+2.6-i*.6,Z),V(X,y+2.25-i*.55,Z+.1),V(X+2.4,y+2.6-i*.6,Z)],.025,.025,6,3)}},120)}

/* =============== BOATS =============== */
const hull=(L,B,D,c)=>{const g=new T.SphereGeometry(1,16,8,0,TAU,PI/2,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=abs(x)**3;p.setXYZ(i,z*B/2,y*D*(1-.3*e)+e*D*.8,x*L/2)}g.computeVertexNormals();put(g,c,3);put(new T.CylinderGeometry(1,1,.06,16),'#d9a868',3,M4(0,-D*.25,0,[B*.4,1,L*.42]));for(const s of[-.22,.18])box('#8a5a32',3,0,-.02,s*L,B*.86,.1,.4)};
const sailB=c=>()=>{hull(6.4,2.3,1.1,'#a8683c');cyl(WD,3,0,3,.3,.07,.11,6.4,6);const s=new T.PlaneGeometry(3.4,4.4,5,5),p=s.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/1.7,v=p.getY(i)/2.2;p.setX(i,p.getX(i)*(1-.28*(v+1)/2));p.setZ(i,(1-u*u)*.7*(1-v*v*.5))}s.computeVertexNormals();put(s,c,0,M4(0,3.7,.4));box(WD,3,0,5.9,.35,2.6,.1,.1);box(WD,3,0,1.5,.35,3.6,.1,.1);put(new T.SphereGeometry(.2,7,5),'#ffc94a',5,M4(0,1.3,2.9))};
const row=flock(()=>{hull(4.4,1.6,.8,'#b0703c');for(const s of[-1,1])tube('#d9a868',3,[V(s*.3,.3,-.3),V(s*1.9,-.2,.5)],.05,.05,2,4)},null,320,320,{r:3,ink:200}),ship=['#ff6a3a','#fff0cc','#2fa8b8'].map(c=>flock(sailB(c),null,900,900,{r:4,ink:420}));
for(const[a,b,r]of[[-49.6,14,.1],[-17,22,-.1],[-10.6,30,3.1],[16,20,.1],[55.6,16,.15],[48.6,22,3]])plant(row,VILLAGE.x+a,LAKE.y+.35,VILLAGE.z+b+14,r,1);
/* some sail in slow rounds about the island */
const FLEET=[0,1,2,0,1,2].map((c,i)=>{const o=plant(ship[c],0,LAKE.y+.5,0,0,1.25);o.a=i*1.05;o.k=[.62,.74,.55,.7,.8,.6][i];o.w=(i%2?1:-1)*(.012+.002*i);o.air=1;return o});
export const moveBoats=t=>{const q=calm?0:t;for(const o of FLEET){const a=o.a+q*o.w,s=Math.sign(o.w),x=LAKE.x+cos(a)*LAKE.rx*o.k,z=LAKE.z+sin(a)*LAKE.rz*o.k+8,y=LAKE.y+.5+.09*sin(q*1.1+o.a*5);o.x=x;o.z=z;o.m.copy(M4(x,y,z,[1.25,1.25,1.25],[sin(q*.9+o.a)*.03,atan2(-sin(a)*LAKE.rx*s,cos(a)*LAKE.rz*s),sin(q*.7+o.a)*.05]))}};
moveBoats(0);
