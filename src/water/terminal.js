/* Leviathan Terminal: the dry halls of the harbour, under a dome of their own right behind the quay. The ships lie outside in the sea, the travellers wait in here:
   an open hall of arches round a pool, over which a model of a whale ship turns, rows of benches that look out at the docks, and a hall with the ticket desks and a
   lounge above them. From the lounge two terraces run on to both sides, with a crescent of shops below them and a stair at the end. Four tall columns of glass hold
   living reef. The two platforms of the trains stand north and south. Built round the middle of the dome: -x is the quay, z the south. Angles as everywhere: 0 south, 90 east */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,mix,V} from '../world/palette.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {chunk} from '../world/blocks.js';
import {block} from '../world/solids.js';
import {at,imesh} from '../world/kit.js';
import {mat} from '../world/ink.js';
import {plant} from '../forest/flock.js';
import {glassOf} from './glass.js';
import {CORALS,WEED} from './reef.js';
import {mkVar,place,buildGeo} from '../world/instancing.js';
import {D} from './land.js';
import {LIT} from './taken.js';
import * as Q from './parts.js';
import {K,TAU,PEARL,PEARL2,GOLD,TEAL,SEAG,WARM,M4,put,box,cyl,lathe,loft,wire,bare,cupola,archPlate,archLine,archPane,pillar,rail,scallop,finial} from './kit.js';

const rad=PI/180,pt=(a,r,y)=>V(sin(a*rad)*r,y,cos(a*rad)*r);
const here=(f,far=1500,s=1)=>chunk(()=>at(D.port.x,D.port.y,D.port.z,0,f,s),far);/* the hall is laid out in its own metres, HS of the world's */const HS=1.45,big=f=>here(f,1500,HS);
/* a ring or a part of one: from angle to angle, through points of [radius, height] */
const arc=(a0,a1,n,sec)=>loft(Array.from({length:n+1},(_,i)=>sec.map(([r,y])=>pt(mix(a0,a1,i/n),r,y))),{caps:true,hard:true});
const line=(a0,a1,n,r,y)=>Array.from({length:n+1},(_,i)=>pt(mix(a0,a1,i/n),r,y));
const flat=(a0,a1,n,r0,r1,y0,y1)=>arc(a0,a1,n,[[r0,y0],[r0,y1],[r1,y1],[r1,y0]]);
/* a double bench with one back, 5 long, along x. One can sit on both sides */
let BENCH,SOFA,TABLE;
const design=()=>{BENCH=mkVar(()=>{for(const e of[-1,1]){put(loft([-2.5,2.5].map(x=>[[.1,.40],[.98,.42],[1.02,.5],[.96,.56],[.1,.52]].map(([z,y])=>[x,y,z*e])),{caps:true,hard:true}),'#ff8d9c',K.pearl);wire(GOLD,K.gold,[V(-2.5,.44,e*1.02),V(0,.44,e*1.02),V(2.5,.44,e*1.02)],.05,2,4)}
  put(loft([-2.5,2.5].map(x=>[[-.12,.4],[-.05,1.25],[.05,1.25],[.12,.4]].map(([z,y])=>[x,y,z])),{caps:true,hard:true}),PEARL,K.pearl);wire(GOLD,K.gold,[V(-2.5,1.28,0),V(0,1.28,0),V(2.5,1.28,0)],.08,2,5);
  for(const x of[-2.1,0,2.1]){put(new T.BoxGeometry(.2,.42,1.7),PEARL2,K.pearl,M4(x,.21,0))}for(const x of[-2.5,2.5])put(lathe([[.2,0],[.12,.3],[.12,1.2],[.22,1.36],[0,1.5]],8),GOLD,K.gold,M4(x,0,0))},null,90,420);
 SOFA=mkVar(()=>{/* a round sofa, open to +z */const s=(r0,r1,y0,y1,c)=>put(loft(Array.from({length:11},(_,i)=>{const a=PI+(i/10-.5)*3.7;return[[r0,y0],[r0,y1],[r1,y1],[r1,y0]].map(([r,y])=>[sin(a)*r,y,cos(a)*r])}),{caps:true,hard:true}),c,K.pearl);s(1.5,2.35,.1,.5,TEAL);s(2.3,2.6,.1,1.2,PEARL);wire(GOLD,K.gold,Array.from({length:11},(_,i)=>{const a=PI+(i/10-.5)*3.7;return V(sin(a)*2.45,1.22,cos(a)*2.45)}),.08,18,5)},null,80,320);
 TABLE=mkVar(()=>{put(lathe([[.5,0],[.16,.15],[.12,.6],[.8,.7],[.82,.78],[0,.78]],16),PEARL,K.pearl);put(new T.TorusGeometry(.8,.05,4,20).rotateX(PI/2),GOLD,K.gold,M4(0,.74,0));bare(()=>put(new T.SphereGeometry(.2,8,6),WARM,K.glow,M4(0,.98,0)))},null,60,260)};
/* a board with lines of light in the writing of the sea: seven departures, each with a jewel in the colour of its line */
const board=(w,h)=>{put(new T.BoxGeometry(w,h,.35),'#0d3f66',K.pearl);wire(GOLD,K.gold,[V(-w/2,-h/2,.1),V(-w/2,h/2,.1),V(0,h/2+.5,.1),V(w/2,h/2,.1),V(w/2,-h/2,.1),V(0,-h/2-.2,.1)].map(v=>v),.16,40,5,.16,true);
 const n=6,C=['#ff9ae0',SEAG,'#ffe28a','#7dffd0','#c9a8ff','#ffb060'];bare(()=>{for(const s of[-1,1])for(let i=0;i<n;i++){const y=h*(.36-.72*i/(n-1));put(new T.OctahedronGeometry(h*.05),C[i],K.glow,M4(-w*.43*s,y,s*.22));let x=-w*.37;for(let k=0;k<7;k++){const l=w*(.03+.05*abs(sin(i*7.3+k*4.1)));put(new T.BoxGeometry(l,h*.045,.05),k>4?'#ffe3a0':SEAG,K.glow,M4((x+l/2)*s,y+(k%2?h*.012:0),s*.2));x+=l+w*(k===4?.09:.018)}}})};

/* what is laid into the floor: a star of sixteen points round the hall, rings of gold and blue */
const inlay=()=>here(()=>{const y=.035;for(const[r0,r1,c,k]of[[47.2,48.2,TEAL,K.pearl],[48.2,48.6,GOLD,K.gold],[66.6,67.0,GOLD,K.gold],[67.0,68.6,'#2c86a8',K.pearl],[68.6,69,GOLD,K.gold]])for(const[a0,a1]of[[-86,86],[94,266]])put(arc(a0,a1,40,[[r0,-.1],[r0,y],[r1,y],[r1,-.1]]),c,k);
 for(let i=0;i<16;i++){if(i===12)continue;const a=i*22.5,l=i%2?60:65.6,w=i%2?2.4:3.6,m=49.4,q=[pt(a,l,0),pt(a+w,m+4,0),pt(a,m,0),pt(a-w,m+4,0)];for(const e of[-1,1])put(loft([[q[0],pt(a+e*w,m+4,0),q[2]].map(v=>[v.x,-.1,v.z]),[q[0],pt(a+e*w,m+4,0),q[2]].map(v=>[v.x,y,v.z])],{caps:true,hard:true}),(e>0)===(i%2>0)?'#ff8d9c':PEARL2,K.pearl)}});
const hall=()=>{/* ten arches in a ring, a crown of ribs over them */const n=10,R=30,W=2*R*Math.tan(PI/n)+.1,TOP=25;
 for(const h of[0,1])big(()=>{for(let i=h*5;i<h*5+5;i++){const a=(i+.5)/n*TAU,b=i/n*TAU;at(sin(a)*R,0,cos(a)*R,a,()=>{archPlate(PEARL,K.pearl,0,-.3,0,W,TOP+.3,W-4.4,20.5,1.7,0,8);for(const s of[-1,1]){archLine(GOLD,0,-.3,s*.9,W-4.0,20.8,.24,0);bare(()=>archLine(SEAG,0,-.3,s*.92,W-2.9,21.7,.07,0,K.glow));for(const e of[-1,1]){put(new T.TorusGeometry(.72,.13,5,18),GOLD,K.gold,M4(e*(W/2-2.7),22.6,s*.9));bare(()=>put(new T.SphereGeometry(.5,10,7),WARM,K.glow,M4(e*(W/2-2.7),22.6,s*.86,[1,1,.35])))}}
    scallop('#ff8d9c',K.pearl,0,21.5,.95,1.9);scallop('#ff8d9c',K.pearl,0,21.5,-.95,1.9,PI)});
   /* a pillar where two arches meet */pillar(sin(b)*(R+.4),0,cos(b)*(R+.4),1.25,TOP-.4,14);
   /* ribs of the vault, and leaves of pearl between them */const rib=(b,r)=>[[R-.2,TOP+.4],[R-3.4,TOP+5.2],[R-10,TOP+8.8],[R-17,TOP+9.8],[9.4,TOP+9.2]].map(([q,y])=>V(sin(b)*q,y,cos(b)*q));wire(GOLD,K.gold,rib(b),.42,18,6,.2);
   const S=[[R-.4,TOP+.9,.98],[R-3.4,TOP+5.0,.93],[R-10,TOP+8.5,.8],[R-17,TOP+9.4,.5],[10.6,TOP+9.1,.06]],G=S.map(([q,y,w])=>{const o=[];for(let k=0;k<=6;k++){const u=a+(k/6-.5)*w*TAU/n*.86;o.push([sin(u)*q,y+.5*cos((k/6-.5)*PI),cos(u)*q])}for(let k=6;k>=0;k--){const u=a+(k/6-.5)*w*TAU/n*.86;o.push([sin(u)*q,y-.3+.5*cos((k/6-.5)*PI),cos(u)*q])}return o});put(loft(G,{caps:true}),i%2?'#8fe0dc':PEARL,K.pearl);
   bare(()=>wire(i%2?SEAG:'#ffd98a',K.glow,rib(a).map(v=>v.multiplyScalar(1).add(V(0,-.55,0))),.09,16,4));}
  put(arc(h*180,h*180+180,24,[[R-1.3,TOP-.2],[R-1.5,TOP+.9],[R+1.5,TOP+.9],[R+1.9,TOP+.3],[R+1.3,TOP-.2]]),PEARL,K.pearl);wire(GOLD,K.gold,line(h*180,h*180+180,30,R+1.85,TOP+.35),.24,36,5);wire(GOLD,K.gold,line(h*180,h*180+180,30,R-1.5,TOP+.4),.18,36,5)});
 /* the crown, from which the model hangs */big(()=>{for(const[r,y,t]of[[9.4,TOP+9.2,.5],[7.9,TOP+9.9,.35]])put(new T.TorusGeometry(r,t,7,48).rotateX(PI/2),GOLD,K.gold,M4(0,y,0));bare(()=>put(new T.TorusGeometry(8.55,.44,6,48).rotateX(PI/2),SEAG,K.glow,M4(0,TOP+9.55,0)));for(let i=0;i<5;i++){const a=i/5*TAU;wire(GOLD,K.gold,[V(sin(a)*9.4,TOP+9.2,cos(a)*9.4),V(sin(a)*6,TOP+7.2,cos(a)*6),V(0,TOP+5.6,0)],.2,10,5)}put(lathe([[.2,-1.2],[1,-.6],[1.2,.2],[.6,1],[0,1.2]],14),GOLD,K.gold,M4(0,TOP+5.4,0));for(const z of[-3.4,3.4])wire(GOLD,K.gold,[V(0,TOP+5,z*.2),V(0,15.6,z*.4)],.05,3,5)});
 /* the rim of the pool */big(()=>{put(arc(0,360,48,[[13.1,-.2],[13.1,.62],[13.9,.72],[14.3,.55],[14.3,-.2]]),PEARL,K.pearl);put(new T.TorusGeometry(13.6,.14,5,64).rotateX(PI/2),GOLD,K.gold,M4(0,.7,0));for(let i=0;i<10;i++){const p=pt(i*36+18,13.7,.7);put(lathe([[.5,0],[.34,.5],[.5,.9],[.2,1.1]],10),GOLD,K.gold,M4(p.x,.7,p.z));bare(()=>put(new T.SphereGeometry(.42,10,8),i%2?WARM:SEAG,K.glow,M4(p.x,2.05,p.z)))}});
  /* the way in from the quay: a blue path with golden edges, and an arch of its own at the skin */
 here(()=>{put(loft([-106,-21.6].map(x=>[[x,-.05,-4.6],[x,.045,-4.6],[x,.045,4.6],[x,-.05,4.6]]),{caps:true,hard:true}),'#2c86a8',K.pearl);for(const e of[-1,1]){box(GOLD,K.gold,-63.8,.04,e*4.7,84,.12,.24);bare(()=>box(SEAG,K.glow,-63.8,.05,e*4.1,83,.03,.12))}
  at(-105,0,0,PI/2,()=>{archPlate(PEARL,K.pearl,0,-.2,0,15,19,8.6,14,2.4,0,10);for(const s of[-1,1]){archLine(GOLD,0,-.2,s*1.25,9.0,14.3,.32,0);archLine(GOLD,0,-.2,s*1.25,11.2,16.4,.18,0);bare(()=>put(new T.SphereGeometry(1.1,12,8),SEAG,K.glow,M4(0,16.7,s*1.2,[1,1.2,.35])));put(new T.TorusGeometry(1.2,.18,5,20),GOLD,K.gold,M4(0,16.7,s*1.25,[1,1.2,1]))}for(const e of[-1,1]){pillar(e*7.6,0,0,.9,19,12);finial(e*7.6,19,0,.6)}put(loft([-1.5,1.5].map(z=>[[-7.8,18.6,z],[-4,20.6,z],[0,22.4,z],[4,20.6,z],[7.8,18.6,z]]),{caps:true,hard:true}),PEARL2,K.pearl);wire(GOLD,K.gold,[V(-8,18.8,0),V(-4,20.8,0),V(0,22.7,0),V(4,20.8,0),V(8,18.8,0)],.3,18,6);finial(0,22.6,0,1)},1.35)});inlay()};


/* the ticket hall in the east: an arcade, desks behind it, two stairs up to a lounge that looks over the whole terminal */
const A0=62,A1=118,F2=8.6,ROOF=18,R0=76,R1=100;
const tickets=()=>{const n=9,st=(A1-A0)/n,mid=(A0+A1)/2;
 here(()=>{/* floor, back wall with windows to the sea, side walls */put(flat(A0,A1,14,R0-1,R1,-.3,.06),'#e9d9c8',K.pearl);wire(GOLD,K.gold,line(A0,A1,14,R0-1,.06),.12,20,4);
  put(flat(A0,A1,14,R1-1,R1,-.5,ROOF),PEARL,K.pearl);for(const a of[A0,A1]){const p=pt(a,(R0+9+R1)/2,0);at(p.x,0,p.z,a*rad,()=>box(PEARL,K.pearl,0,ROOF/2-.2,0,1,ROOF+.4,R1-R0-9))}
  for(let i=0;i<n;i++){const a=A0+(i+.5)*st,p=pt(a,R1-1.05,0);if(i===4){continue}archPane('#62dbe8',K.pane,p.x,10,p.z,5.4,6.6,a*rad+PI,1);archLine(GOLD,p.x,9.95,p.z,5.7,6.8,.16,a*rad+PI);const q=pt(a,R1+.05,0);archPane(WARM,K.pane,q.x,1.2,q.z,5.4,6.6,a*rad,1);archLine(GOLD,q.x,1.1,q.z,5.7,6.8,.16,a*rad);archPane('#62dbe8',K.pane,q.x,10,q.z,5.4,6.6,a*rad,1);archLine(GOLD,q.x,9.95,q.z,5.7,6.8,.16,a*rad)}
  /* the arcade, on both floors */for(let i=0;i<n;i++){const a=A0+(i+.5)*st,w=2*R0*Math.tan(st*rad/2)+.12,p=pt(a,R0,0);archPlate(PEARL,K.pearl,p.x,-.2,p.z,w,F2+.2,w*.74,F2*.86,1.1,a*rad,6);const f=pt(a,R0-.6,0);archLine(GOLD,f.x,-.2,f.z,w*.74+.3,F2*.86+.2,.15,a*rad+PI);archPlate(PEARL,K.pearl,p.x,F2+.3,p.z,w,ROOF-F2-.2,w*.78,(ROOF-F2)*.84,.8,a*rad,6);archLine(GOLD,f.x,F2+.3,f.z,w*.78+.3,(ROOF-F2)*.84+.15,.13,a*rad+PI);const c=pt(a,R0+4,F2-.6);cyl(GOLD,K.gold,c.x,c.y,c.z,.05,.05,1,5);bare(()=>put(new T.SphereGeometry(.4,10,8),WARM,K.glow,M4(c.x,c.y-.7,c.z)))}});
 here(()=>{/* the gallery, and the landing that joins the stairs to it */put(flat(A0,A1,14,R0-1.1,R0+9,F2-.5,F2+.3),PEARL,K.pearl);wire(GOLD,K.gold,line(A0,A1,16,R0-1.15,F2+.1),.18,22,5);bare(()=>wire(SEAG,K.wire,line(A0,A1,16,R0-1.12,F2-.35),.09,20,4));
  const L0=mid-7,L1=mid+7;put(flat(L0,L1,5,R0+8.8,R1-1,F2-.5,F2+.3),PEARL,K.pearl);rail(line(A0+.6,L0,7,R0+8.8,F2+.3),1.1,2);rail(line(L1,A1-.6,7,R0+8.8,F2+.3),1.1,2);rail(line(A0+.6,A1-.6,14,R0-.7,F2+.3),1.1,2.2);
  /* two stairs along the back wall */const m=22,S0=R0+10.6,S1=R1-1.6,dA=.62/((S0+S1)/2)/rad;for(const e of[-1,1]){const from=e<0?L0:L1;for(let i=0;i<m;i++){const y=(F2+.3)*(1-(i+1)/(m+1)),a0=from+e*i*dA,a1=from+e*(i+1.04)*dA;put(arc(min(a0,a1),max(a0,a1),1,[[S0,max(0,y-1.1)],[S0,y],[S1,y],[S1,max(0,y-1.1)]]),i%2?PEARL:'#e9e0d2',K.pearl)}
   const top=k=>(F2+.3)*(1-k),Q1=Array.from({length:7},(_,i)=>pt(from+e*i/6*m*dA,S0-.05,top(i/6)));rail(Q1,1.1,2);put(loft(Array.from({length:7},(_,i)=>{const a=from+e*i/6*m*dA,y=top(i/6);return[pt(a,S0-.2,max(0,y-1.5)),pt(a,S0,max(0,y-1.5)),pt(a,S0,y+.1),pt(a,S0-.2,y+.1)]}),{caps:true,hard:true}),PEARL2,K.pearl);rail([pt(from,S0-.05,F2+.3),pt(from,R0+8.9,F2+.3)],1.1,2)}
  /* the desks, with lights over each place */put(flat(mid-13,mid+13,10,R0+6.4,R0+7.4,0,1.12),PEARL2,K.pearl);put(flat(mid-13.3,mid+13.3,10,R0+6.2,R0+7.6,1.12,1.24),TEAL,K.pearl);wire(GOLD,K.gold,line(mid-13.3,mid+13.3,12,R0+6.2,1.18),.08,16,4);for(let i=0;i<5;i++){const a=mid-10.4+i*5.2,p=pt(a,R0+6.35,0),q=pt(a,R0+7.1,0);at(p.x,0,p.z,a*rad+PI,()=>{archPane('#62dbe8',K.pane,0,.12,-.02,2,.86,0,.5);archLine(GOLD,0,.1,.03,2.2,.9,.06,0)});at(q.x,1.24,q.z,a*rad+PI,()=>{put(new T.BoxGeometry(1.1,.75,.12),'#0d3f66',K.pearl,M4(0,.36,0,[1,1,1],[-.25,0,0]));bare(()=>{for(let k=0;k<3;k++)put(new T.BoxGeometry(.8-.2*k,.07,.04),k?SEAG:'#ffe3a0',K.glow,M4(0,.56-.19*k,.07+.05*(k-1),[1,1,1],[-.25,0,0]))})})}
  /* the roof: a wave of pearl on golden ribs */const P=t=>[[R0-4.2,ROOF+.7],[R0-2,ROOF+2.4],[R0+4,ROOF+3.5],[R0+11,ROOF+2.2],[R1+.8,ROOF+.4]][t];put(arc(A0-1.6,A1+1.6,18,[0,1,2,3,4].map(P).concat([4,3,2,1,0].map(t=>[P(t)[0],P(t)[1]-.5]))),TEAL,K.pearl);for(const t of[0,4])wire(GOLD,K.gold,line(A0-1.6,A1+1.6,18,P(t)[0],P(t)[1]-.2),.26,28,5);for(let i=0;i<=n;i++){const a=A0+i*st;wire(GOLD,K.gold,[0,1,2,3,4].map(t=>pt(a,P(t)[0],P(t)[1]+.05)),.2,14,5);const q=pt(a,R0-.2,0);pillar(q.x,-.1,q.z,.55,ROOF+.6,9)}put(flat(A0-.5,A1+.5,14,R0-.7,R1,ROOF-.2,ROOF+.3),PEARL,K.pearl)});
 /* the great board over the arcade */here(()=>{const p=pt(mid,R0-3.6,ROOF+5.6);at(p.x,p.y,p.z,mid*rad+PI,()=>{board(22,7);for(const e of[-1,1])wire(GOLD,K.gold,[V(e*8,-3.5,0),V(e*8.3,-4.3,-1),V(e*8.6,-5.2,-2.6)],.2,8,5);scallop('#ff8d9c',K.pearl,0,3.9,0,2.6)})})};

/* the terraces on both sides of the lounge: [from, to, way outward]. Below them the shops, at their end a stair down */
const WING=[[A0,44,-1],[A1,150,1]],DEEP=9,WAY=.3+F2;
let SHOP;const goods=[['#ff7d92','#fff4e2'],['#2fb7c9','#fff4e2'],['#ffb04a','#fff4e2'],['#8f7bff','#fff4e2']];
/* a shop: open in front (+z, at 0), a counter, shelves up to the ceiling, a cloth over the front and a golden sign on it */
const shops=()=>{SHOP=goods.map(([c,c2],k)=>mkVar(()=>{const W=7.9,H=F2-.5;box(PEARL,K.pearl,0,H/2,-DEEP+.4,W,H,.7);for(const e of[-1,1])box(PEARL,K.pearl,e*(W/2-.1),H/2,-DEEP/2,.34,H,DEEP-.4);put(loft([-W/2,W/2].map(x=>[[x,-.1,-DEEP+.2],[x,.07,-DEEP+.2],[x,.07,-.1],[x,-.1,-.1]]),{caps:true,hard:true}),'#e9d9c8',K.pearl);
   archPlate(PEARL,K.pearl,0,-.1,-.3,W+.2,H+.1,W-1.4,H*.86,.7,0,8);archLine(GOLD,0,-.1,.1,W-1.1,H*.86+.2,.14,0);
   /* the cloth */const n=7,w=(W-.6)/n;for(let i=0;i<n;i++){const x=(i-3)*w;put(loft([-w/2,w/2].map(X=>[[x+X,5.5,.0],[x+X,5.2,1.3],[x+X,4.5,2.3],[x+X,3.9,2.42],[x+X,4.36,2.2],[x+X,5.05,1.24],[x+X,5.36,.0]]),{caps:true,hard:true}),i%2?c2:c,0)}for(const e of[-1,1])wire(GOLD,K.gold,[V(e*3.55,3.6,.1),V(e*3.55,3.9,1.1),V(e*3.55,4.4,2.2)],.07,6,4);
   /* the sign */put(new T.CylinderGeometry(1,1,.24,20).rotateX(PI/2),'#0d3f66',K.pearl,M4(0,6.9,.3));put(new T.TorusGeometry(1.02,.13,5,22),GOLD,K.gold,M4(0,6.9,.36));bare(()=>put([()=>new T.OctahedronGeometry(.6),()=>new T.TorusGeometry(.42,.13,6,16),()=>new T.SphereGeometry(.5,10,8),()=>new T.TorusKnotGeometry(.34,.11,30,5)][k](),k%2?SEAG:'#ffe3a0',K.glow,M4(0,6.9,.44,[1,1,.5])));
   /* the counter, and what lies on it */box('#c88a4e',0,0,.6,-2.6,5.2,1.1,1.1);box(PEARL,K.pearl,0,1.2,-2.6,5.5,.14,1.4);box(GOLD,K.gold,0,.18,-2.03,5.2,.1,.06);const J=[TEAL,'#ff8ad0','#ffe28a',SEAG,'#8f7bff','#ffb060'];
   for(let i=0;i<5;i++){const x=-2.1+i*1.05;put(lathe([[.16,0],[.36,.12],[.4,.22],[0,.16]],9),GOLD,K.gold,M4(x,1.27,-2.5));put(i%2?new T.OctahedronGeometry(.26):new T.SphereGeometry(.27,8,6),J[(i+k)%6],i===2?K.glow:K.pearl,M4(x,1.62,-2.5))}
   /* the shelves */for(let r=0;r<4;r++){const y=1.5+r*1.35;box('#c88a4e',0,0,y,-7.95,6.6,.12,.9);for(let i=0;i<7;i++){const x=-2.85+i*.95,q=J[(i*2+r+k)%6];if((i+r+k)%4===3){bare(()=>put(new T.OctahedronGeometry(.26),q,K.glow,M4(x,y+.4,-7.9,[1,1.4,1])));continue}put(lathe([[.2,.06],[.32,.28],[.28,.52],[.14,.66],[.2,.8],[0,.8]],7),q,(i+r)%3?K.pearl:K.gold,M4(x,y,-7.9,[1,.8+.25*((i+k)%2),1]))}}
   /* two lights under the ceiling */for(const e of[-1,1]){cyl(GOLD,K.gold,e*1.9,H-.6,-4.4,.04,.04,1.3,4);bare(()=>put(new T.SphereGeometry(.34,8,6),WARM,K.glow,M4(e*1.9,H-1.4,-4.4)))}},
  ()=>{const W=7.9,H=F2-.5;box(PEARL,K.pearl,0,H/2,-DEEP/2,W,H,DEEP-1);box(c,0,0,4.8,.8,7.2,1.2,2.8);bare(()=>box('#ffd9a0',K.glow,0,2.2,-.45,5.6,3.6,.1))},80,700))};
const wings=()=>{shops();for(const[a0,a1,e]of WING)here(()=>{const n=12,lo=min(a0,a1),hi=max(a0,a1);
  put(flat(lo,hi,n,R0-1.1,R0+DEEP,F2-.5,WAY),PEARL,K.pearl);wire(GOLD,K.gold,line(lo,hi,n+2,R0-1.15,F2+.1),.18,20,5);bare(()=>wire(SEAG,K.wire,line(lo,hi,n+2,R0-1.12,F2-.35),.09,18,4));
  rail(line(a0+e*.6,a1,n,R0-.7,WAY),1.1,2.2);rail(line(a0+e*.4,a1,n,R0+DEEP-.3,WAY),1.1,2.2);
  /* the stair at the end, as wide as the terrace is deep but for a step on both sides */const m=22,S0=R0+1.6,S1=R0+DEEP-1.2,dA=.62/((S0+S1)/2)/rad;for(let i=0;i<m;i++){const y=WAY*(1-(i+1)/(m+1)),u=a1+e*i*dA,w=a1+e*(i+1.04)*dA;put(arc(min(u,w),max(u,w),1,[[S0,max(0,y-1.1)],[S0,y],[S1,y],[S1,max(0,y-1.1)]]),i%2?PEARL:'#e9e0d2',K.pearl)}
  for(const q of[S0,S1]){const y=k=>WAY*(1-k);rail(Array.from({length:7},(_,i)=>pt(a1+e*i/6*m*dA,q,y(i/6))),1.1,2);put(loft(Array.from({length:7},(_,i)=>{const a=a1+e*i/6*m*dA,h=y(i/6),b=max(0,h-1.5);return[pt(a,q-.12,b),pt(a,q+.12,b),pt(a,q+.12,h+.1),pt(a,q-.12,h+.1)]}),{caps:true,hard:true}),PEARL2,K.pearl)}
  rail([pt(a1,R0-.7,WAY),pt(a1,S0,WAY)],1.1,1);rail([pt(a1,S1,WAY),pt(a1,R0+DEEP-.3,WAY)],1.1,1);/* the wall that carries the end of the terrace */const p=pt(a1-e*.25,R0+DEEP/2,0);at(p.x,0,p.z,a1*rad,()=>box(PEARL,K.pearl,0,(F2-.5)/2,0,.6,F2-.5,DEEP-.6))});
 const d=D.port;let k=0;for(const[a0,a1,e]of WING){const n=Math.floor(abs(a1-a0)/6),st=(a1-a0)/n;for(let i=0;i<n;i++){const a=a0+(i+.5)*st,p=pt(a,R0,0);place(SHOP[k++%4],d.x+p.x,d.y,d.z+p.z,a*rad+PI,1);
   /* on the terrace, over every shop, a seat or a planter */const q=pt(a,R0+4.4,WAY);if(i%2)place(Q.BED,d.x+q.x,d.y+q.y+.02,d.z+q.z,0,.62);else{place(SOFA,d.x+q.x,d.y+q.y,d.z+q.z,a*rad+PI,1);place(TABLE,d.x+q.x,d.y+q.y,d.z+q.z,0,1)}}}};

/* ---- four columns of glass with a living reef inside ---- */
const TANK=[45,135,225,315].map(a=>pt(a,58,0)),TR=3.2,TH=21;let FISH;const fishes=[];
const tanks=()=>{const d=D.port;here(()=>{for(const p of TANK){put(lathe([[4.6,-.3],[4.6,.4],[4.2,.6],[4.0,1.3],[3.5,1.6],[0,1.6]],28),PEARL,K.pearl,M4(p.x,0,p.z));put(lathe([[3.4,TH],[4.1,TH+.4],[4.3,TH+1.3],[3.2,TH+2.4],[1.6,TH+3.4],[.4,TH+4],[0,TH+4]],28),PEARL,K.pearl,M4(p.x,0,p.z));finial(p.x,TH+3.9,p.z,.7);for(const[y,r,t]of[[.5,4.45,.13],[1.55,3.55,.17],[TH+.1,3.55,.17],[TH+1.2,4.35,.15]])put(new T.TorusGeometry(r,t,5,32).rotateX(PI/2),GOLD,K.gold,M4(p.x,y,p.z));bare(()=>{for(const[y,r]of[[1.0,4.18],[TH+.7,4.2]])put(new T.TorusGeometry(r,.12,5,32).rotateX(PI/2),SEAG,K.glow,M4(p.x,y,p.z))});for(let i=0;i<6;i++){const a=i/6*TAU;wire(GOLD,K.gold,[V(p.x+sin(a)*3.3,1.5,p.z+cos(a)*3.3),V(p.x+sin(a+.5)*3.3,TH/2,p.z+cos(a+.5)*3.3),V(p.x+sin(a+1)*3.3,TH+.2,p.z+cos(a+1)*3.3)],.09,8,4)}
   /* a stem of stone for the corals to sit on */put(lathe([[2.4,1.5],[1.7,2.6],[1.0,4.6],[.7,8],[.3,11],[0,11.6]],9),'#7a6aa8',K.pearl,M4(p.x,0,p.z))}});
 const G=[];TANK.forEach((p,k)=>{const g=new T.CylinderGeometry(TR,TR,TH-1.6,28,1,true),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*6,u.getY(i)*TH);g.translate(d.x+p.x,d.y+1.6+(TH-1.6)/2,d.z+p.z);G.push(g);block(d.x+p.x,d.z+p.z,TR+.1,d.y+TH,d.y,1);
  const C=['#ff8ad0','#ffb060','#8f7bff','#7dffd0','#7ad8ff'];for(let i=0;i<13;i++){const a=i*2.4,h=i<7?0:(i-6)*1.35,r=i<7?2.1:1.3-h*.10;plant(CORALS[(i+k)%5],d.x+p.x+sin(a)*r,d.y+1.6+h+(i<7?0:.3),d.z+p.z+cos(a)*r,a,i<7?1.05:.8,C[(i*2+k)%5])}for(let i=0;i<2;i++)plant(WEED,d.x+p.x+sin(i*3+.7)*2.3,d.y+1.6,d.z+p.z+cos(i*3+.7)*2.3,i,.42+.1*(i%2),['#58e08a','#2fb7a0'][i%2]);
  for(let i=0;i<11;i++)fishes.push({p,a:i*1.7,r:1.75+(i%4)*.3,y:4+(i*1.63)%15,v:(i%2?1:-1)*(.35+.09*(i%5)),s:.8+.25*(i%3)})});glassOf(mergeGeometries(G));
 const[g]=buildGeo(()=>{put(new T.SphereGeometry(.5,9,6),'#ffffff',K.pearl,M4(0,0,0,[.34,.62,1]));put(loft([[-.03,.03].flatMap(x=>[[x,0,-.4]]).concat([[.03,.45,-.95],[-.03,.45,-.95]]),[[-.03,0,-.4],[.03,0,-.4],[.03,-.45,-.95],[-.03,-.45,-.95]]],{caps:false}),'#ffe9b0',K.pearl)});
 FISH=imesh(g,mat,fishes.length);FISH.castShadow=false;const c=new T.Color();fishes.forEach((_,i)=>FISH.setColorAt(i,c.set(['#ffb04a','#ff7dc0','#5ff2ff','#ffe25a','#a48bff'][i%5])));moveTerminal({x:d.x,z:d.z})};
const m4=new T.Matrix4,e4=new T.Euler,q4=new T.Quaternion,p4=new T.Vector3,s4=new T.Vector3;
export const moveTerminal=cp=>{if(!FISH)return;const d=D.port,t=ST.time;if(!(FISH.visible=Math.hypot(cp.x-d.x,cp.z-d.z)<190))return;fishes.forEach((f,i)=>{const a=f.a+t*f.v;p4.set(d.x+f.p.x+sin(a)*f.r,d.y+f.y+sin(t*.6+i)*.5,d.z+f.p.z+cos(a)*f.r);q4.setFromEuler(e4.set(0,a+(f.v>0?PI/2:-PI/2)+sin(t*7+i)*.16,0));FISH.setMatrixAt(i,m4.compose(p4,q4,s4.setScalar(f.s*.8)))});FISH.instanceMatrix.needsUpdate=true};

/* ---- the desk where one asks the way, with a clock of four faces over it, on the way to the tickets ---- */
const clock=()=>here(()=>at(58,0,0,0,()=>{put(lathe([[3.4,-.1],[3.4,1.05],[3.7,1.1],[3.7,1.25],[2.7,1.25],[2.7,-.1]],32),PEARL,K.pearl);for(const[r,y]of[[3.45,.25],[3.72,1.18]])put(new T.TorusGeometry(r,.07,5,36).rotateX(PI/2),GOLD,K.gold,M4(0,y,0));bare(()=>put(new T.TorusGeometry(3.43,.06,5,36).rotateX(PI/2),SEAG,K.glow,M4(0,.7,0)));pillar(0,0,0,.7,8.2,14);
 put(new T.BoxGeometry(3.2,3.2,3.2),PEARL,K.pearl,M4(0,9.7,0));for(let i=0;i<4;i++)at(0,9.7,0,i*PI/2,()=>{put(new T.CylinderGeometry(1.32,1.32,.16,28).rotateX(PI/2),'#0d3f66',K.pearl,M4(0,0,1.62));put(new T.TorusGeometry(1.36,.14,6,30),GOLD,K.gold,M4(0,0,1.68));bare(()=>{for(let k=0;k<12;k++){const a=k/12*TAU;put(new T.BoxGeometry(.07,k%3?.16:.3,.05),'#ffe3a0',K.glow,M4(sin(a)*1.06,cos(a)*1.06,1.72,[1,1,1],[0,0,-a]))}for(const[a,l]of[[1.05,.62],[5.6,.9]])put(new T.BoxGeometry(.1,l,.05),SEAG,K.glow,M4(sin(a)*l/2,cos(a)*l/2,1.74,[1,1,1],[0,0,-a]))})});
 for(const x of[-1.6,1.6])for(const z of[-1.6,1.6]){put(new T.SphereGeometry(.3,8,6),GOLD,K.gold,M4(x,8.1,z));put(new T.SphereGeometry(.3,8,6),GOLD,K.gold,M4(x,11.3,z))}cupola(TEAL,K.pearl,0,11.3,0,1.9,.8,14,20);finial(0,12.8,0,.45)}));

/* luggage: trunks with golden bands, and a cart that carries them */
let TRUNK,CART;const trunks=()=>{const trunk=(c,x,y,z,w,h,l,r=0)=>at(x,y,z,r,()=>{put(loft([-w/2,w/2].map(X=>[[X,0,-l/2],[X,h*.8,-l/2],[X,h,-l*.3],[X,h,l*.3],[X,h*.8,l/2],[X,0,l/2]]),{caps:true,hard:true}),c,K.pearl);for(const e of[-.3,.3])box(GOLD,K.gold,e*w,h/2+.01,0,.09,h+.05,l+.05);box(GOLD,K.gold,0,h*.62,l/2,.18,.2,.08)});
 TRUNK=mkVar(()=>{trunk('#b0567a',0,0,0,1.5,.8,.9,.1);trunk('#2f7fa8',.1,.8,0,1.1,.6,.7,-.2);trunk('#d99a4a',-1.2,0,.5,.8,1.0,.6,.7);trunk('#5a4f9a',1.2,0,.3,.7,.6,.6,-.5)},null,40,240);
 CART=mkVar(()=>{box(GOLD,K.gold,0,.42,0,1.5,.1,2.6);for(const x of[-.6,.6])for(const z of[-.9,.9])put(new T.TorusGeometry(.2,.09,6,14).rotateY(PI/2),'#3a4a6a',0,M4(x,.28,z));for(const x of[-.7,.7])wire(GOLD,K.gold,[V(x,.42,-1.25),V(x,1.9,-1.25),V(x,2.3,-.9),V(x,2.3,0),V(x,2.3,.9),V(x,1.9,1.25),V(x,.42,1.25)],.06,18,5);for(const z of[-.8,.8])put(new T.CylinderGeometry(.05,.05,1.4,5).rotateZ(PI/2),GOLD,K.gold,M4(0,2.3,z));trunk('#2f7fa8',0,.47,-.5,1.2,.7,1.1);trunk('#b0567a',0,.47,.7,1.1,.9,.8);trunk('#d99a4a',0,1.17,-.45,.8,.45,.7,.3)},null,40,240)};

let W;/* the model over the pool is one more ship of the harbour, only small: see port.js */
export const MODEL={x:0,y:0,z:0,s:.56};
/* three thin rings of light about the model, held by the crown */
const orbits=()=>here(()=>{const y=22.4;for(const[r,rx,rz,c]of[[15.6,.16,.1,SEAG],[17.4,-.2,.16,'#ffd98a']]){bare(()=>put(new T.TorusGeometry(r,.11,5,72).rotateX(PI/2),c,K.glow,M4(0,y,0,[1,1,1],[rx,0,rz])));put(new T.TorusGeometry(r+.2,.12,5,72).rotateX(PI/2),GOLD,K.gold,M4(0,y,0,[1,1,1],[rx,0,rz]));for(let i=0;i<3;i++){const a=i/3*TAU+rx*4,p=V(sin(a)*(r+.2),0,cos(a)*(r+.2)).applyEuler(new T.Euler(rx,0,rz));wire(GOLD,K.gold,[V(p.x,y+p.y,p.z),V(p.x*.86,y+15,p.z*.86),V(sin(a)*13.2,(25+9.2)*HS,cos(a)*13.2)],.06,10,4)}}});
export const terminal=()=>{const d=D.port,X=(x,z,r=0)=>[d.x+x,d.y,d.z+z,r];Object.assign(MODEL,{x:d.x,y:d.y+22.4,z:d.z});design();trunks();hall();tickets();wings();tanks();clock();orbits();
 /* rows of benches on both sides of the way in, with the docks before their eyes, in two groups with a garden between them, and a circle of them round the pool */
 for(const e of[-1,1]){for(const x of[-62,-67.5,-73,-85,-90.5,-96])for(const z of[11,17.2,23.4,29.6])if(Math.hypot(x,z)<100&&(x<-60||z<25))place(BENCH,...X(x,e*z,PI/2),1);
  for(const z of[12,20,28])place(Q.BED,...X(-79,e*z,0),1.1);place(CART,...X(-79,e*35,.4*e),1);place(CART,...X(-57,e*8,PI/2+.3*e),1);place(TRUNK,...X(-67.4,e*33.6,.5),1);place(TRUNK,...X(-90,e*33.6,2),1);place(TRUNK,...X(33,e*48,1.2),1);place(CART,...X(66,e*12,.3*e),1);place(TRUNK,...X(68,e*24,.8),1)}
 for(let i=0;i<14;i++){const a=i/14*TAU+PI/14;if(abs(sin(a)+1)<.05)continue;place(BENCH,...X(sin(a)*29,cos(a)*29,a),1)}
 /* the lounge upstairs */for(let i=0;i<7;i++){const a=A0+4+i*8,p=pt(a,R0+3.6,WAY);place(SOFA,d.x+p.x,d.y+p.y,d.z+p.z,a*rad+PI,1);place(TABLE,d.x+p.x,d.y+p.y,d.z+p.z,0,1)}
 for(const[x,z]of[[-23,54],[-23,-54],[27,55],[27,-55]])place(Q.TREE[(x>0)+(z>0)],...X(x,z,x),1.25);for(const x of[-54,-70,-86,-99])for(const e of[-1,1])place(Q.LAMP,...X(x,e*6.6),1);
 for(const e of[-1,1]){place(Q.STALL[1+(e>0)],...X(57,e*26,-PI/2-e*.42),1);place(Q.STALL[0],...X(-50,e*42,PI*.7*(e>0?1:-1)+(e>0?0:0)),1);for(const x of[-49,-36])place(Q.BED,...X(x,e*(x<-40?24:36),0),1)}
 for(const[x,z,r,c,s]of[[0,0,50,'#7fe8f0',.8],[-78,20,32,'#ffd48a',.85],[-78,-20,32,'#ffd48a',.85],[82,0,38,'#ffd48a',.9],[62,48,24,'#ffcf8a',.8],[50,-64,30,'#ffcf8a',.8],[-34,0,30,'#ffd48a',.5],...TANK.map(p=>[p.x,p.z,12,'#7fe8f0',.7])])LIT.push([d.x+x,d.z+z,r,c,s])};
