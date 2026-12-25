/* Leviathan Terminal: the dry halls of the harbour, under a dome of their own right behind the quay. The ships lie outside in the sea, the travellers wait in here:
   an open hall of arches round a pool, over which a model of a whale ship turns, rows of benches that look out at the docks, and a hall with the ticket desks and a
   lounge above them. The two platforms of the trains stand north and south. Built round the middle of the dome: -x is the quay, z the south. Angles as everywhere: 0 south, 90 east */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,mix,V} from '../world/palette.js';
import {chunk} from '../world/blocks.js';
import {at} from '../world/kit.js';
import {mkVar,place} from '../world/instancing.js';
import {D} from './land.js';
import {LIT} from './taken.js';
import * as Q from './parts.js';
import {K,TAU,PEARL,PEARL2,GOLD,TEAL,SEAG,WARM,M4,put,box,cyl,lathe,loft,wire,bare,archPlate,archLine,archPane,pillar,rail,scallop,finial} from './kit.js';

const rad=PI/180,pt=(a,r,y)=>V(sin(a*rad)*r,y,cos(a*rad)*r);
const here=(f,far=1500)=>chunk(()=>at(D.port.x,D.port.y,D.port.z,0,f),far);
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

const hall=()=>{/* ten arches in a ring, a crown of ribs over them */const n=10,R=30,W=2*R*Math.tan(PI/n)+.1,TOP=25;
 for(const h of[0,1])here(()=>{for(let i=h*5;i<h*5+5;i++){const a=(i+.5)/n*TAU,b=i/n*TAU;at(sin(a)*R,0,cos(a)*R,a,()=>{archPlate(PEARL,K.pearl,0,-.3,0,W,TOP+.3,W-4.4,20.5,1.7,0,8);for(const s of[-1,1]){archLine(GOLD,0,-.3,s*.9,W-4.0,20.8,.24,0);bare(()=>archLine(SEAG,0,-.3,s*.92,W-2.9,21.7,.07,0,K.glow));for(const e of[-1,1]){put(new T.TorusGeometry(.72,.13,5,18),GOLD,K.gold,M4(e*(W/2-2.7),22.6,s*.9));bare(()=>put(new T.SphereGeometry(.5,10,7),WARM,K.glow,M4(e*(W/2-2.7),22.6,s*.86,[1,1,.35])))}}
    scallop('#ff8d9c',K.pearl,0,21.5,.95,1.9);scallop('#ff8d9c',K.pearl,0,21.5,-.95,1.9,PI)});
   /* a pillar where two arches meet */pillar(sin(b)*(R+.4),0,cos(b)*(R+.4),1.25,TOP-.4,14);
   /* ribs of the vault, and leaves of pearl between them */const rib=(b,r)=>[[R-.2,TOP+.4],[R-3.4,TOP+5.2],[R-10,TOP+8.8],[R-17,TOP+9.8],[9.4,TOP+9.2]].map(([q,y])=>V(sin(b)*q,y,cos(b)*q));wire(GOLD,K.gold,rib(b),.42,18,6,.2);
   const S=[[R-.4,TOP+.9,.98],[R-3.4,TOP+5.0,.93],[R-10,TOP+8.5,.8],[R-17,TOP+9.4,.5],[10.6,TOP+9.1,.06]],G=S.map(([q,y,w])=>{const o=[];for(let k=0;k<=6;k++){const u=a+(k/6-.5)*w*TAU/n*.86;o.push([sin(u)*q,y+.5*cos((k/6-.5)*PI),cos(u)*q])}for(let k=6;k>=0;k--){const u=a+(k/6-.5)*w*TAU/n*.86;o.push([sin(u)*q,y-.3+.5*cos((k/6-.5)*PI),cos(u)*q])}return o});put(loft(G,{caps:true}),i%2?'#8fe0dc':PEARL,K.pearl);
   bare(()=>wire(i%2?SEAG:'#ffd98a',K.glow,rib(a).map(v=>v.multiplyScalar(1).add(V(0,-.55,0))),.09,16,4));}
  put(arc(h*180,h*180+180,24,[[R-1.3,TOP-.2],[R-1.5,TOP+.9],[R+1.5,TOP+.9],[R+1.9,TOP+.3],[R+1.3,TOP-.2]]),PEARL,K.pearl);wire(GOLD,K.gold,line(h*180,h*180+180,30,R+1.85,TOP+.35),.24,36,5);wire(GOLD,K.gold,line(h*180,h*180+180,30,R-1.5,TOP+.4),.18,36,5)});
 /* the crown, from which the model hangs */here(()=>{for(const[r,y,t]of[[9.4,TOP+9.2,.5],[7.9,TOP+9.9,.35]])put(new T.TorusGeometry(r,t,7,48).rotateX(PI/2),GOLD,K.gold,M4(0,y,0));bare(()=>put(new T.TorusGeometry(8.55,.44,6,48).rotateX(PI/2),SEAG,K.glow,M4(0,TOP+9.55,0)));for(let i=0;i<5;i++){const a=i/5*TAU;wire(GOLD,K.gold,[V(sin(a)*9.4,TOP+9.2,cos(a)*9.4),V(sin(a)*6,TOP+7.2,cos(a)*6),V(0,TOP+5.6,0)],.2,10,5)}put(lathe([[.2,-1.2],[1,-.6],[1.2,.2],[.6,1],[0,1.2]],14),GOLD,K.gold,M4(0,TOP+5.4,0));for(const z of[-3.4,3.4])wire(GOLD,K.gold,[V(0,TOP+5,z*.2),V(0,15.6,z*.4)],.05,3,5)});
 /* the rim of the pool */here(()=>{put(arc(0,360,48,[[13.1,-.2],[13.1,.62],[13.9,.72],[14.3,.55],[14.3,-.2]]),PEARL,K.pearl);put(new T.TorusGeometry(13.6,.14,5,64).rotateX(PI/2),GOLD,K.gold,M4(0,.7,0));for(let i=0;i<10;i++){const p=pt(i*36+18,13.7,.7);put(lathe([[.5,0],[.34,.5],[.5,.9],[.2,1.1]],10),GOLD,K.gold,M4(p.x,.7,p.z));bare(()=>put(new T.SphereGeometry(.42,10,8),i%2?WARM:SEAG,K.glow,M4(p.x,2.05,p.z)))}
  /* the way in from the quay: a blue path with golden edges, and an arch of its own at the skin */put(loft([-63,-15].map(x=>[[x,-.05,-3.4],[x,.045,-3.4],[x,.045,3.4],[x,-.05,3.4]]),{caps:true,hard:true}),'#2c86a8',K.pearl);for(const e of[-1,1]){box(GOLD,K.gold,-39,.04,e*3.5,48,.12,.2);bare(()=>box(SEAG,K.glow,-39,.05,e*3.0,47,.03,.10))}
  at(-62,0,0,PI/2,()=>{archPlate(PEARL,K.pearl,0,-.2,0,15,19,8.6,14,2.4,0,10);for(const s of[-1,1]){archLine(GOLD,0,-.2,s*1.25,9.0,14.3,.32,0);archLine(GOLD,0,-.2,s*1.25,11.2,16.4,.18,0);bare(()=>put(new T.SphereGeometry(1.1,12,8),SEAG,K.glow,M4(0,16.7,s*1.2,[1,1.2,.35])));put(new T.TorusGeometry(1.2,.18,5,20),GOLD,K.gold,M4(0,16.7,s*1.25,[1,1.2,1]))}for(const e of[-1,1]){pillar(e*7.6,0,0,.9,19,12);finial(e*7.6,19,0,.6)}put(loft([-1.5,1.5].map(z=>[[-7.8,18.6,z],[-4,20.6,z],[0,22.4,z],[4,20.6,z],[7.8,18.6,z]]),{caps:true,hard:true}),PEARL2,K.pearl);wire(GOLD,K.gold,[V(-8,18.8,0),V(-4,20.8,0),V(0,22.7,0),V(4,20.8,0),V(8,18.8,0)],.3,18,6);finial(0,22.6,0,1)})})};

/* the ticket hall in the east: an arcade, desks behind it, two stairs up to a lounge that looks over the whole terminal */
const A0=66,A1=116,F2=7,ROOF=14.4,R0=47.5,R1=65;
const tickets=()=>{const n=7,st=(A1-A0)/n,mid=(A0+A1)/2;
 here(()=>{/* floor, back wall with windows to the sea, side walls */put(flat(A0,A1,14,R0-1,R1,-.3,.06),'#e9d9c8',K.pearl);wire(GOLD,K.gold,line(A0,A1,14,R0-1,.06),.12,20,4);
  put(flat(A0,A1,14,R1-1,R1,-.5,ROOF),PEARL,K.pearl);for(const a of[A0,A1]){const p=pt(a,(R0+9+R1)/2,0);at(p.x,0,p.z,a*rad,()=>box(PEARL,K.pearl,0,ROOF/2-.2,0,1,ROOF+.4,R1-R0-9))}
  for(let i=0;i<n;i++){const a=A0+(i+.5)*st,p=pt(a,R1-1.05,0);if(i===3){continue}archPane('#62dbe8',K.pane,p.x,8.1,p.z,4.4,5.2,a*rad+PI,1);archLine(GOLD,p.x,8.05,p.z,4.7,5.4,.16,a*rad+PI);const q=pt(a,R1+.05,0);archPane(WARM,K.pane,q.x,1.2,q.z,4.4,5.4,a*rad,1);archLine(GOLD,q.x,1.1,q.z,4.7,5.6,.16,a*rad);archPane('#62dbe8',K.pane,q.x,8.1,q.z,4.4,5.2,a*rad,1);archLine(GOLD,q.x,8.05,q.z,4.7,5.4,.16,a*rad)}
  /* the arcade, on both floors */for(let i=0;i<n;i++){const a=A0+(i+.5)*st,w=2*R0*Math.tan(st*rad/2)+.12,p=pt(a,R0,0);archPlate(PEARL,K.pearl,p.x,-.2,p.z,w,F2+.2,w*.74,F2*.86,1.1,a*rad,6);const f=pt(a,R0-.6,0);archLine(GOLD,f.x,-.2,f.z,w*.74+.3,F2*.86+.2,.15,a*rad+PI);archPlate(PEARL,K.pearl,p.x,F2+.3,p.z,w,ROOF-F2-.2,w*.78,(ROOF-F2)*.84,.8,a*rad,6);archLine(GOLD,f.x,F2+.3,f.z,w*.78+.3,(ROOF-F2)*.84+.15,.13,a*rad+PI);const c=pt(a,R0+4,F2-.6);cyl(GOLD,K.gold,c.x,c.y,c.z,.05,.05,1,5);bare(()=>put(new T.SphereGeometry(.4,10,8),WARM,K.glow,M4(c.x,c.y-.7,c.z)))}});
 here(()=>{/* the gallery, and the landing that joins the stairs to it */put(flat(A0,A1,14,R0-1.1,R0+9,F2-.5,F2+.3),PEARL,K.pearl);wire(GOLD,K.gold,line(A0,A1,16,R0-1.15,F2+.1),.18,22,5);bare(()=>wire(SEAG,K.wire,line(A0,A1,16,R0-1.12,F2-.35),.09,20,4));
  const L0=mid-6,L1=mid+6;put(flat(L0,L1,5,R0+8.8,R1-1,F2-.5,F2+.3),PEARL,K.pearl);rail(line(A0+.6,L0,7,R0+8.8,F2+.3),1.1,2);rail(line(L1,A1-.6,7,R0+8.8,F2+.3),1.1,2);rail(line(A0+.6,A1-.6,14,R0-.7,F2+.3),1.1,2.2);
  /* two stairs along the back wall */const m=18,S0=R0+10.6,S1=R1-1.6,dA=.62/((S0+S1)/2)/rad;for(const e of[-1,1]){const from=e<0?L0:L1;for(let i=0;i<m;i++){const y=(F2+.3)*(1-(i+1)/(m+1)),a0=from+e*i*dA,a1=from+e*(i+1.04)*dA;put(arc(min(a0,a1),max(a0,a1),1,[[S0,max(0,y-1.1)],[S0,y],[S1,y],[S1,max(0,y-1.1)]]),i%2?PEARL:'#e9e0d2',K.pearl)}
   const top=k=>(F2+.3)*(1-k),Q1=Array.from({length:7},(_,i)=>pt(from+e*i/6*m*dA,S0-.05,top(i/6)));rail(Q1,1.1,2);put(loft(Array.from({length:7},(_,i)=>{const a=from+e*i/6*m*dA,y=top(i/6);return[pt(a,S0-.2,max(0,y-1.5)),pt(a,S0,max(0,y-1.5)),pt(a,S0,y+.1),pt(a,S0-.2,y+.1)]}),{caps:true,hard:true}),PEARL2,K.pearl);rail([pt(from,S0-.05,F2+.3),pt(from,R0+8.9,F2+.3)],1.1,2)}
  /* the desks, with lights over each place */put(flat(mid-13,mid+13,10,R0+6.4,R0+7.4,0,1.12),PEARL2,K.pearl);put(flat(mid-13.3,mid+13.3,10,R0+6.2,R0+7.6,1.12,1.24),TEAL,K.pearl);wire(GOLD,K.gold,line(mid-13.3,mid+13.3,12,R0+6.2,1.18),.08,16,4);for(let i=0;i<5;i++){const a=mid-10.4+i*5.2,p=pt(a,R0+6.35,0),q=pt(a,R0+7.1,0);at(p.x,0,p.z,a*rad+PI,()=>{archPane('#62dbe8',K.pane,0,.12,-.02,2,.86,0,.5);archLine(GOLD,0,.1,.03,2.2,.9,.06,0)});at(q.x,1.24,q.z,a*rad+PI,()=>{put(new T.BoxGeometry(1.1,.75,.12),'#0d3f66',K.pearl,M4(0,.36,0,[1,1,1],[-.25,0,0]));bare(()=>{for(let k=0;k<3;k++)put(new T.BoxGeometry(.8-.2*k,.07,.04),k?SEAG:'#ffe3a0',K.glow,M4(0,.56-.19*k,.07+.05*(k-1),[1,1,1],[-.25,0,0]))})})}
  /* the roof: a wave of pearl on golden ribs */const P=t=>[[R0-4.2,ROOF+.7],[R0-2,ROOF+2.4],[R0+4,ROOF+3.5],[R0+11,ROOF+2.2],[R1+.8,ROOF+.4]][t];put(arc(A0-1.6,A1+1.6,18,[0,1,2,3,4].map(P).concat([4,3,2,1,0].map(t=>[P(t)[0],P(t)[1]-.5]))),TEAL,K.pearl);for(const t of[0,4])wire(GOLD,K.gold,line(A0-1.6,A1+1.6,18,P(t)[0],P(t)[1]-.2),.26,28,5);for(let i=0;i<=n;i++){const a=A0+i*st;wire(GOLD,K.gold,[0,1,2,3,4].map(t=>pt(a,P(t)[0],P(t)[1]+.05)),.2,14,5);const q=pt(a,R0-.2,0);pillar(q.x,-.1,q.z,.55,ROOF+.6,9)}put(flat(A0-.5,A1+.5,14,R0-.7,R1,ROOF-.2,ROOF+.3),PEARL,K.pearl)});
 /* the great board over the arcade */here(()=>{const p=pt(mid,R0-3.6,ROOF+5.6);at(p.x,p.y,p.z,mid*rad+PI,()=>{board(15,5);for(const e of[-1,1])wire(GOLD,K.gold,[V(e*5.4,-2.5,0),V(e*5.8,-3.6,-1),V(e*6,-4.4,-2.6)],.2,8,5);scallop('#ff8d9c',K.pearl,0,2.9,0,2)})})};

let W;/* the model over the pool is one more ship of the harbour, only small: see port.js */
export const MODEL={x:0,y:0,z:0,s:.37};
export const terminal=()=>{const d=D.port,X=(x,z,r=0)=>[d.x+x,d.y,d.z+z,r];Object.assign(MODEL,{x:d.x,y:d.y+15.4,z:d.z});design();hall();tickets();
 /* rows of benches on both sides of the way in, with the docks before their eyes, and a circle of them round the pool */
 for(const e of[-1,1])for(const x of[-38,-43.5,-49,-54.5])for(const z of[8.4,14.6,20.8])if(!(x<-50&&z>20))place(BENCH,...X(x,e*z,PI/2),1);
 for(let i=0;i<10;i++){const a=i/10*TAU+PI/10;if(abs(sin(a)+1)<.06)continue;place(BENCH,...X(sin(a)*20.5,cos(a)*20.5,a),1)}
 /* the lounge upstairs */for(let i=0;i<6;i++){const p=pt(A0+4.6+i*8.2,R0+3.6,F2+.3);place(SOFA,d.x+p.x,d.y+p.y,d.z+p.z,(A0+4.6+i*8.2)*rad+PI,1);place(TABLE,d.x+p.x,d.y+p.y,d.z+p.z,0,1)}
 for(const[x,z]of[[-27,29],[-27,-29],[27,29],[27,-29]])place(Q.TREE[(x>0)+(z>0)],...X(x,z,x),1);for(const x of[-34,-46,-58])for(const e of[-1,1])place(Q.LAMP,...X(x,e*4.9),1);for(const e of[-1,1]){place(Q.STALL[1+(e>0)],...X(39,e*23.5,-PI/2-e*.55),1);place(Q.BED,...X(-60.5,e*17,0),1);place(Q.BED,...X(-33,e*22,0),1)}
 for(const[x,z,r,c,s]of[[0,0,34,'#7fe8f0',.8],[-46,14,20,'#ffd48a',.8],[-46,-14,20,'#ffd48a',.8],[50,0,26,'#ffd48a',.9],[-20,0,24,'#ffd48a',.5]])LIT.push([d.x+x,d.z+z,r,c,s])};
